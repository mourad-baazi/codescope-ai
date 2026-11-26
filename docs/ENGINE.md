# The review engine

This is the part of CodeScopeAI that actually reads code. It's split into a few services that the webhook route calls in order. I kept them as separate files so I could test and change each one on its own.

```
prFiles ──▶ security.js ──┬─ analyzeSupplyChainRisk
                          ├─ analyzeSensitivePathAccess
                          ├─ detectInsecurePatterns
                          └─ detectPerformanceRegressions
        ──▶ analyzer.js ──── analyzePullRequest (Claude)
                  │
                  ▼
        calculateOverallRiskScore ──▶ getCriticalIssues ──▶ autofix
```

---

## 1. Picking which files to look at (`server/services/github.js`)

Most of a PR's diff is noise for a reviewer, and every line I send to Claude costs money. So before anything else:

- **`filterFilesToReview`** drops lock files (`package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`, `Cargo.lock`...), minified files, source maps, `dist/`, `build/`, `node_modules/`, `vendor/`, binaries and deleted files.
- **`prioritizeFiles`** sorts what's left so files with names like `auth`, `security`, `payment` or `api` come first. If something gets cut for size, it's never the risky stuff.
- **`limitFilesToReview`** stops adding files once the 1000-line budget is used up.

## 2. Security analyzer (`server/services/security.js`)

One `SecurityAnalyzer` class with four independent checks. Each one returns its own result object, so the risk score can weigh them separately.

| Check | What it does |
|---|---|
| `analyzeSupplyChainRisk` | Finds `package.json` / `requirements.txt` changes, pulls out newly added packages, looks up their metadata, and flags risky ones (possible typosquats, unmaintained, very low downloads). |
| `analyzeSensitivePathAccess` | Pure rules, no AI. Paths with `auth/`, `payment/`, `encryption/`, `.env`, `secrets/` are **critical**, and `config/`, `security/`, `admin/` are **high**. Each touch adds to a score (+10 critical, +5 high, +2 medium, plus extra for modified or removed files). |
| `detectInsecurePatterns` | Runs on code files only and asks Claude to look for SQL injection, XSS, hardcoded secrets, insecure crypto, and so on. It returns structured vulnerabilities with a severity. |
| `detectPerformanceRegressions` | Looks for nested loops in hot paths, N+1 queries and leak-prone patterns. |

AI responses don't always come back as clean JSON, so `parseAIResponse` tries a few ways to pull JSON out of the text before giving up. That was the source of most of my early bugs.

## 3. Claude analyzer (`server/services/analyzer.js`)

`analyzePullRequest(owner, repo, prNumber, userId, tier)` is the general code-quality pass:

1. **Daily limit** (`checkUserLimit`): starter 10 a day, pro 50, enterprise unlimited, counted from the `reviews` table. If the check itself fails, I let the review through rather than block the user.
2. **Cache lookup**: `calculateFilesHash` makes a SHA-256 hash of the changed files. If `cached_reviews` has that hash and it's less than 30 days old, I return it, which costs nothing.
3. **Token budget**: `estimateTokens` guesses about 4 tokens per line. Over 15,000 input tokens, `truncateFiles` trims files (keeping the high-priority ones) to fit.
4. **Prompt**: `generateCodeReviewPrompt` in `server/utils/prompts.js` builds a structured prompt with severity sections.
5. **Model fallback**: `callClaudeWithFallback` tries `CLAUDE_MODEL` (if set), then `claude-haiku-4-5`, then `claude-3-5-haiku-20241022`. It only moves to the next model on a "model not found" error. Auth or rate-limit errors stop right away, since retrying wouldn't help.
6. **Parse**: `parseClaudeResponse` turns the text into issues with severity, file and category (`categorizeIssue`), plus an overall score.
7. **Cache write**: the result is stored under the hash for next time.

## 4. Risk score (`calculateOverallRiskScore` in `server/routes/webhook.js`)

I wanted one number someone could look at in a second. It's a weighted sum, capped at 100:

| Signal | Weight | How it's counted |
|---|---|---|
| Code quality | 30% | `(100 - qualityScore)` |
| Vulnerabilities | 40% | 15 per high, 5 per medium |
| Supply chain | 15% | 10 per high-risk package, 5 per medium |
| Sensitive paths | 10% | the path score from above |
| Performance | 5% | 5 per high-impact issue |

Security gets the biggest weight on purpose. A messy PR is annoying, but a PR with SQL injection is dangerous.

## 5. Auto-fix (`server/services/autofix.js` + `generateAutoFixes`)

Only certain issue types count as auto-fixable (`isAutoFixable`): SQL injection, XSS, missing input validation, insecure crypto, hardcoded secrets, unused imports, deprecated functions, syntax errors, code style and security headers. Auto-fix only runs when the risk score is **under 80**. Above that, I think a human should look first instead of a bot patching things.

For each fixable issue:

1. **Get the full file**, trying four sources in order: Contents API → Blob API by SHA → `raw_url` → rebuild from the diff (`reconstructFileFromDiff`).
2. **`generateDiffPatch`** sends Claude only the relevant lines around the issue (`extractRelevantLines`, ±5 lines) and asks for a unified diff.
3. **`parseDiffPatch`** + **`applyFileChange`** apply the hunks and commit to a new branch.
4. **`applyPatchAndCreatePR`** opens a fix PR that links back to the original one.

Big files go through `handleLargeFileFixing`, which works on chunks so the prompt stays small.
