# The PR review workflow

This is the path a single pull request takes through the system, from GitHub firing a webhook to a review sitting on the PR. All of it lives in `POST /api/webhook/github` (`server/routes/webhook.js`).

```mermaid
flowchart TD
    A[GitHub: PR opened / synchronize] -->|signed webhook| B{Valid HMAC signature?}
    B -- no --> X1[401, stop]
    B -- yes --> C{pull_request event,<br/>opened or synchronize?}
    C -- no --> X2[200 ignored]
    C -- yes --> D[Find installation → user]
    D -- not found --> X3[404]
    D --> E{Repo connected<br/>and monitored?}
    E -- no --> X4[Log 'skipped' activity, 200]
    E -- yes --> F{Diff > 1000 lines?}
    F -- yes --> X5[Comment 'please split', log, 200]
    F -- no --> G[Security analysis<br/>supply chain · paths · vulns · perf]
    G --> H[Claude code-quality analysis]
    H --> I[Weighted risk score 0-100]
    I --> J{Fixable critical issues<br/>and risk < 80?}
    J -- yes --> K[Generate patches, open fix PR]
    J -- no --> L
    K --> L[Post review comment on PR]
    L --> M[Save review to Supabase]
    M --> N[200 to GitHub]
```

## Step by step

### 0. Verifying the request
`verifyWebhookMiddleware` (`server/utils/verifyWebhook.js`) recomputes the HMAC-SHA256 of the raw body using `GITHUB_WEBHOOK_SECRET` and compares it to the `X-Hub-Signature-256` header with a timing-safe comparison. Without this, anyone could POST fake PRs to my server and burn my Claude credits.

### 1. Filtering events
I only care about `pull_request` events with action `opened` (new PR) or `synchronize` (new commits pushed). Everything else gets a 200 straight away, so GitHub doesn't treat it as a failure.

### 2. Who owns this?
The payload has an installation ID. I look it up in `github_installations` to find the user, and if that misses, I fall back to matching the repo owner's login. Then I check `github_repositories` by `full_name` (falling back to owner + name, because older rows weren't stored consistently).

If the repo isn't connected or monitoring is off, I still write a "skipped" row to `reviews`, so the user can see in their activity feed that the PR arrived but was ignored on purpose.

### 3. Size guard
I add up the changed lines across the PR's patches. Over 1000, I post a comment asking the author to split the PR, log it, and stop. This is my main cost control.

### 4. Analysis
I run the security analyzer's four checks and the Claude code-quality pass, then combine them into one `comprehensiveAnalysis` object. [ENGINE.md](ENGINE.md) explains each check.

### 5. Risk and auto-fix
`calculateOverallRiskScore` gives a number from 0 to 100. `getCriticalIssues` pulls out the high-severity, auto-fixable findings. If there are any and the risk is under 80, `generateAutoFixes` tries to open a fix PR. If auto-fix fails, I log it and keep going, because the review is still useful without it.

### 6. Comment and save
`formatComprehensiveReviewComment` builds one markdown comment: risk score, security findings, quality issues, and a link to the fix PR if there is one. Then the review is saved to `reviews` with the full analysis JSON, which is what the dashboard reads.

## Failure handling

This was the part that took the most iterations.

- **Always return 200 to GitHub**, even on errors. A 500 makes GitHub retry, which used to give me duplicate reviews.
- **Tell the developer.** On failure I post a short error comment on the PR, so nobody sits waiting for a review that will never come.
- **Log it.** Failures are saved to `reviews` with an error status, so they show up on the dashboard.
- **Saving to the database is best-effort.** If the save fails after the comment was posted, I don't fail the webhook, because the user already has their review.

## Onboarding flow (how a repo gets connected)

1. User signs up. Database triggers create their analytics row, free subscription and onboarding row (see [DATABASE.md](DATABASE.md)).
2. **Connect GitHub**: they install the GitHub App, and GitHub redirects to my callback (`server/routes/github.js`), which upserts the row in `github_installations`.
3. **Select repos**: the chosen repos are upserted into `github_repositories` with `is_monitored = true`.
4. **Done**: `user_onboarding.step` moves to `setup_complete` / `completed`, and PRs on those repos start getting reviewed.

I use upserts with `onConflict` on purpose. Users often reinstall the app or reselect repos, and plain inserts kept hitting unique-constraint errors.
