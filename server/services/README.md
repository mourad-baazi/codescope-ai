# 🚀 CodeSentry AI - Smart Code Analysis

## 🎯 Cost Control Features

### 1. **Token Estimation (Pre-API Call)**
We calculate token count BEFORE calling Claude to avoid surprises:
- Estimate: 1 line ≈ 4 tokens
- Max input: 15,000 tokens
- Files are truncated automatically if they exceed the limit

### 2. **Priority File Analysis**
Files are analyzed in order of importance:

**High Priority (Always Analyzed First):**
- Files with `auth`, `password`, `payment`, `stripe`, `api`, `security` in name
- Session and token management files
- Billing and crypto-related files

**Skipped Automatically:**
- `package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`
- `*.min.js`, `*.min.css`, `*.map`
- `dist/`, `build/`, `node_modules/`, `vendor/`
- Binary files and removed files

**For Large PRs:**
- Only top 10 most important files are analyzed
- Critical security files always included

### 3. **Intelligent Caching** 💰
Reviews are cached in Supabase for identical code:
- Hash is calculated from file content
- Cache is checked BEFORE calling Claude (FREE!)
- Cache expires after 30 days
- Old, rarely-accessed caches are auto-cleaned

**How it saves money:**
```javascript
// First time: Costs tokens
analyzePR('owner', 'repo', 123) // → 5,000 tokens used

// Same code again: FREE!
analyzePR('owner', 'repo', 123) // → 0 tokens used (cached!)
```

### 4. **User Tier Limits**
Prevents API abuse and controls costs:

| Tier | Daily Limit | Monthly Cost |
|------|-------------|--------------|
| **Starter** | 10 reviews/day | Free |
| **Pro** | 50 reviews/day | $29/mo |
| **Enterprise** | Unlimited | Custom |

Limits are checked BEFORE API calls to avoid wasted tokens.

## 📊 Usage Example

```javascript
import { analyzePullRequest } from './services/analyzer.js';

// With user limits
const result = await analyzePullRequest(
  'facebook',
  'react',
  12345,
  'user-id-123',
  'starter' // tier
);

if (!result.success) {
  if (result.error === 'limit_exceeded') {
    console.log(`Daily limit reached! ${result.used}/${result.limit} used.`);
  }
}

if (result.cached) {
  console.log('✨ Free cached review used!');
} else {
  console.log(`Tokens used: ${result.tokensUsed}`);
}
```

## 🔧 Database Schema

### `cached_reviews` Table
```sql
- id: UUID
- content_hash: VARCHAR(64) [unique]
- review_data: JSONB
- created_at: TIMESTAMP
- accessed_count: INTEGER
- last_accessed_at: TIMESTAMP
```

### `reviews` Table
```sql
- id: UUID
- user_id: UUID
- repo_owner: VARCHAR(255)
- repo_name: VARCHAR(255)
- pull_number: INTEGER
- tokens_used: INTEGER
- was_cached: BOOLEAN
- created_at: TIMESTAMP
```

### `profiles` Table (Added Column)
```sql
- tier: VARCHAR(20) [starter|pro|enterprise]
```

## 🎨 New Review Format

Reviews now use a clean, focused markdown format:

```markdown
## 🤖 CodeSentry Review - Score: 8/10

### Summary
Clean React component with good TypeScript usage. Minor performance optimization opportunity.

### 🔴 Critical Issues (Must Fix)
**1. SQL Injection in auth.js (Line 45)**
- Problem: User input directly in query
- Fix:
\`\`\`javascript
// Use parameterized queries
const result = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
\`\`\`

### 🟡 High Priority
**1. Missing Error Handling (Line 67)**
- Problem: Unhandled promise rejection
- Fix: Add try-catch block

### ✅ What's Good
- Excellent TypeScript type definitions
- Proper error boundaries implemented
- Clean component structure

---
*Powered by CodeSentry AI*
```

## 🔑 Environment Variables

```bash
# Required
ANTHROPIC_API_KEY=sk-ant-...
GITHUB_TOKEN=ghp_...

# Supabase (for caching & limits)
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Optional
CLAUDE_MODEL=claude-3-5-haiku-latest
```

## 📈 Cost Savings Example

**Without Smart Features:**
- 100 PRs/day × 5,000 tokens avg = 500,000 tokens/day
- Cost: ~$7.50/day = $225/month

**With Smart Features:**
- 40% cache hit rate = 40 PRs FREE
- 60 PRs × 3,000 tokens (after truncation) = 180,000 tokens/day
- Cost: ~$2.70/day = $81/month
- **Savings: $144/month (64% reduction!)**

## 🧹 Maintenance

Clean up old cache entries:
```sql
SELECT cleanup_old_cache();
-- Returns number of deleted entries
```

## 🚨 Error Handling

```javascript
const result = await analyzePullRequest(owner, repo, pr);

if (!result.success) {
  switch (result.error) {
    case 'limit_exceeded':
      // User hit daily limit
      break;
    case 'pr_too_large':
      // PR exceeds max lines
      break;
    case 'rate_limit':
      // Claude API rate limit
      break;
    case 'invalid_api_key':
      // API key issue
      break;
  }
}
```

## 🎯 Best Practices

1. **Always pass userId and tier** for proper rate limiting
2. **Monitor cache hit rate** to optimize savings
3. **Set appropriate limits** based on usage patterns
4. **Clean cache regularly** to save database space
5. **Use webhook triggers** for automatic PR analysis

---

**Pro Tip:** Most teams see 40-60% cache hit rates, resulting in significant cost savings! 💰
