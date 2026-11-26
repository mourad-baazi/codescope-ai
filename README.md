# CodeScopeAI

Live demo: https://vicode-blush.vercel.app/

> An AI code reviewer that plugs into your GitHub repos, catches bugs before they hit production, and actually explains what's wrong instead of just saying that something *is* wrong.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat&logo=supabase&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white)

![Landing page](client/public/images/vicode1.jpg)

---

## What is this?

CodeScopeAI is a full-stack app I built that reviews pull requests automatically. You install the GitHub App on your repos, and every time a PR is opened or updated, my server pulls the diff, runs it through a few security checks plus Claude, and posts a review comment on the PR with a risk score. For simple problems it can even open a second PR with the fix.

Think of it as a senior dev who never sleeps reading every PR you push.

## Why I built it

I was tired of waiting hours (sometimes days) for reviews on my own projects. And when I was learning, I wanted something that told me *why* my code was bad, not just "rejected". So I built the tool I wished existed.

- **For students**: instant feedback without bugging anyone
- **For teams**: the obvious stuff gets caught automatically, so human reviewers can focus on design

---

## How it's put together

```
GitHub PR opened/updated
        │  (webhook, HMAC-signed)
        ▼
┌─────────────────────┐    ┌──────────────────────────┐
│ Express server      │───▶│ Review engine            │
│ /api/webhook/github │    │  • file filter + priority│
└─────────────────────┘    │  • security analyzer     │
        │                  │  • Claude analyzer       │
        │                  │  • risk score            │
        │                  │  • auto-fix generator    │
        ▼                  └──────────────────────────┘
┌─────────────────────┐                 │
│ Supabase (Postgres) │◀────────────────┘ save review
│ RLS on every table  │                 │
└─────────────────────┘                 ▼
        ▲                    comment (+ fix PR) on GitHub
        │
┌─────────────────────┐
│ React dashboard     │  repos, reviews, analytics, onboarding
└─────────────────────┘
```

I wrote up the three parts I spent the most time on in more detail:

| Doc | What's in it |
|---|---|
| [docs/ENGINE.md](docs/ENGINE.md) | The review engine: security analyzer, Claude analyzer, risk score, auto-fix |
| [docs/WORKFLOW.md](docs/WORKFLOW.md) | What happens step by step from "PR opened" to "comment posted", including every early exit |
| [docs/DATABASE.md](docs/DATABASE.md) | The Supabase schema, RLS policies, triggers and the review cache |

---

## Features

### The review pipeline
1. **Webhook arrives**: I verify the HMAC signature, then only handle `opened` and `synchronize` PR events.
2. **Ownership check**: I look up which user installed the GitHub App and whether they're monitoring this repo.
3. **Size guard**: PRs over 1000 changed lines get a friendly "please split this up" comment instead of a review.
4. **Security pass**: supply-chain check on new dependencies, sensitive path detection (`auth/`, `payment/`, `.env`...), insecure pattern detection, and performance regression detection.
5. **Claude pass**: the filtered, prioritized diff goes to Claude with a structured prompt, and I parse the answer into categorized issues.
6. **Risk score**: everything is combined into one weighted score from 0 to 100.
7. **Auto-fix**: if there are fixable critical issues and the risk is under 80, I generate a patch and open a fix PR.
8. **Comment + save**: the review is posted on the PR and stored in Supabase for the dashboard.

### Dashboard
- Connect GitHub and pick which repos to monitor (with an on/off toggle per repo)
- Browse past reviews with a full breakdown
- Analytics: PRs reviewed, issues caught, time saved
- Plan and billing page
- A guided onboarding flow (welcome → connect GitHub → select repos → done)

![Dashboard](client/public/images/vicode3.jpg)

### Cost controls
Claude calls cost money, so I added guardrails:
- **1000-line limit** per PR
- **Token estimate before the call** (about 4 tokens per line, 15k max input); files get truncated if needed
- **Review cache**: a SHA-256 hash of the changed files, so the same code never gets paid for twice (30-day freshness)
- **Daily limits per plan**: starter 10, pro 50, enterprise unlimited
- **Model fallback**: Claude Haiku 4.5 first (cheapest), then Claude 3.5 Haiku if that model isn't available. You can put a preferred model first with the `CLAUDE_MODEL` env var.

---

## Tech stack

| Layer | Tech | Why I picked it |
|-------|------|-----|
| Frontend | React 18, TypeScript, Vite | Fast dev loop and type safety |
| Styling | Tailwind CSS, Radix UI, Framer Motion | Consistent design, accessible primitives, smooth animation |
| Routing | Wouter | Tiny and does what I need |
| Server state | TanStack Query | Caching and refetching without writing it myself |
| Backend | Express, Node.js | Simple, and lots of middleware |
| Database | Supabase (Postgres) | Auth built in, Row Level Security |
| AI | Anthropic Claude API | Best code understanding of what I tested |
| GitHub | GitHub App + Octokit | Webhooks, installation tokens, repo access |
| Security | Helmet, express-rate-limit, HMAC webhook verification | Standard hardening |
| Hosting | Vercel | The `api/` folder wraps Express as a serverless function |

---

## Project structure

```
├── api/index.ts                 # Vercel serverless entry (wraps the Express app)
├── client/src/
│   ├── components/              # Landing sections, dashboard layout, analytics
│   ├── contexts/AuthContext.tsx # Supabase auth state
│   ├── hooks/                   # useReviews, useRepositories, useAnalytics...
│   └── pages/                   # Dashboard, onboarding, auth pages
├── server/
│   ├── index.ts                 # Express setup
│   ├── routes/
│   │   ├── webhook.js           # The pipeline (the main brain, ~970 lines)
│   │   ├── github.js            # GitHub App install callback, repo selection
│   │   ├── reviews.js, stats.js, plans.js, health.js
│   ├── services/
│   │   ├── analyzer.js          # Claude calls, caching, token budget, limits
│   │   ├── security.js          # Supply chain, sensitive paths, vulns, perf
│   │   ├── autofix.js           # Diff patches and fix PRs
│   │   ├── github.js            # Octokit helpers, file filter and priority
│   │   └── supabase.js          # Database helpers
│   └── utils/
│       ├── prompts.js           # Prompt templates and response parser
│       └── verifyWebhook.js     # HMAC-SHA256 signature check
├── shared/schema.ts
├── database_setup.sql           # Core tables, RLS, signup triggers
├── github_integration_tables.sql# GitHub installs, repos, onboarding
└── supabase/migrations/         # Review cache
```

---

## Running it locally

You'll need Node 20+, a Supabase project, a GitHub App, and an Anthropic API key.

```bash
npm install
cp .env.example .env      # fill in your own keys
npm run dev               # http://localhost:5000
```

To set up the database, run `database_setup.sql`, then `github_integration_tables.sql`, then `supabase/migrations/002_cached_reviews_and_limits.sql` in the Supabase SQL editor. There's one gotcha with the `reviews` table, which I explain in [docs/DATABASE.md](docs/DATABASE.md#things-id-improve).

For the webhook to reach your laptop, point your GitHub App's webhook URL at a tunnel (ngrok or similar) ending in `/api/webhook/github`, and use the same secret as `GITHUB_WEBHOOK_SECRET`.

---

## Things I'm proud of

**Webhook reliability.** GitHub doesn't wait for you. If the server crashes mid-analysis, the event is just gone. So the endpoint always answers 200 (otherwise GitHub retries and you get duplicate reviews), logs the failure to the database, and posts an error comment so the developer knows something went wrong.

**The file content fallback chain.** To generate a fix you need the full file, not just the diff, and that's surprisingly hard to get reliably. I ended up with four steps: Contents API → Blob API by SHA → `raw_url` → rebuild the file from the patch. One of them always works.

**Security by default in the database.** Every user table has Row Level Security, so even if I write a buggy API route, one user can't read another user's reviews.

**The risk score.** Instead of dumping 30 issues on someone, every finding feeds into one weighted 0–100 score, so you can tell at a glance whether a PR is scary.
