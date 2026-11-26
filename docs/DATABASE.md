# Database design

CodeScopeAI runs on Supabase (Postgres). I designed the schema around one rule: **the database should protect user data even if my API code has a bug.** So every user-owned table has Row Level Security turned on, with policies tied to `auth.uid()`.

The schema lives in three files, run in this order:

1. `database_setup.sql`: core app tables and signup triggers
2. `github_integration_tables.sql`: GitHub App installs, repos, onboarding
3. `supabase/migrations/002_cached_reviews_and_limits.sql`: review cache and extra indexes

## Entity diagram

```mermaid
erDiagram
    AUTH_USERS ||--o| SUBSCRIPTIONS : has
    AUTH_USERS ||--o{ INVOICES : has
    AUTH_USERS ||--|| USER_ANALYTICS : has
    AUTH_USERS ||--|| USER_ONBOARDING : has
    AUTH_USERS ||--o{ REVIEWS : owns
    AUTH_USERS ||--o{ REPOSITORIES : owns
    AUTH_USERS ||--o{ GITHUB_INSTALLATIONS : installs
    GITHUB_INSTALLATIONS ||--o{ GITHUB_REPOSITORIES : contains
    CACHED_REVIEWS {
        varchar content_hash UK
        jsonb review_data
        int accessed_count
    }
    GITHUB_REPOSITORIES {
        bigint github_repo_id
        text full_name
        bool is_monitored
        bigint webhook_id
    }
    REVIEWS {
        text repo_name
        int pr_number
        jsonb analysis
    }
```

Every foreign key to `auth.users` uses `ON DELETE CASCADE`, so deleting an account cleans up everything that user owns.

## Tables

### Core (`database_setup.sql`)
| Table | Purpose |
|---|---|
| `subscriptions` | Plan name and price (new users get `Free`), Stripe IDs, billing period |
| `invoices` | Billing history |
| `user_analytics` | One row per user: PRs reviewed, issues found, time saved. Unique on `user_id`. |
| `reviews` | One row per PR event: repo, PR number, status, issue count, and the analysis as JSONB. Skipped, too-large and failed events are logged here too, which is what the dashboard's activity feed and the daily limit count read. |
| `repositories` | Repos connected through the older webhook-per-repo flow |

### GitHub integration (`github_integration_tables.sql`)
| Table | Purpose |
|---|---|
| `github_installations` | One row per GitHub App install: account, permissions, events |
| `github_repositories` | Repos picked for monitoring. `is_monitored` is the on/off toggle, and `webhook_id` / `last_webhook_delivery` are for debugging deliveries. **Unique on `(installation_id, github_repo_id)`**, so the same repo can't be added twice. |
| `user_onboarding` | Where the user is in setup. `step` has a `CHECK` constraint: `welcome → connect_github → select_repos → setup_complete → completed`. |

### Cache (`002_cached_reviews_and_limits.sql`)
| Table | Purpose |
|---|---|
| `cached_reviews` | Claude results keyed by a SHA-256 `content_hash` of the PR files. `accessed_count` and `last_accessed_at` record how often each one gets reused. |

## Row Level Security

- User tables: users can `SELECT` / `INSERT` / `UPDATE` (and sometimes `DELETE`) **only rows where `user_id = auth.uid()`**.
- `cached_reviews`: readable by any signed-in user (a cache hit doesn't reveal who wrote the code), but **only the service role can insert**.
- The backend uses the service-role key for webhook work, because GitHub calls me without a user session. The frontend only ever uses the anon key, so RLS always applies to it.

## Triggers and functions

| Trigger | What it does |
|---|---|
| `update_updated_at_column()` | Shared trigger function that keeps `updated_at` current on every table that has one |
| `on_auth_user_created_analytics` | Creates an empty `user_analytics` row when someone signs up |
| `on_auth_user_created_subscription` | Gives every new user a `Free` subscription |
| `on_auth_user_created_onboarding` | Starts the user at the `welcome` onboarding step |
| `on_cache_accessed` → `increment_cache_access()` | Bumps the access counter on cache hits |
| `cleanup_old_cache()` | Deletes cache entries older than 90 days that were reused fewer than 2 times |

The signup triggers mean onboarding needs no extra API calls: by the time the user lands on the dashboard, their rows already exist.

## Indexes

I added indexes for the queries that run on every webhook:

- `github_installations(installation_id)`, the first lookup on each webhook
- `github_repositories(github_repo_id)`, `(installation_id)`, `(is_monitored)`
- `reviews(user_id, created_at)`, used to count today's reviews for the plan limit
- `reviews(repo_name, pr_number)`, which loads review history for a PR
- `cached_reviews(content_hash)`, the cache lookup

## Things I'd improve

- `reviews` is defined twice, in `database_setup.sql` and in the migration, and the two versions don't match. The first one has no `analysis` column, and its `status` CHECK only allows `completed / in_progress / failed`, but the webhook also writes `skipped`. Because of `IF NOT EXISTS`, whichever file runs first wins. I'd merge them into one numbered migration with the full status list.
- `repositories` and `github_repositories` overlap, because I switched from per-repo webhooks to a GitHub App halfway through. The old table could be retired.
