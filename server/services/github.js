import { Octokit } from '@octokit/rest';

const octokit = new Octokit(
  process.env.GITHUB_TOKEN ? { auth: process.env.GITHUB_TOKEN } : {}
);

/**
 * Get pull request files with diff
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @param {number} pull_number - Pull request number
 * @returns {Array} - Array of file changes
 */
export async function getPullRequestFiles(owner, repo, pull_number) {
  try {
    const { data: files } = await octokit.pulls.listFiles({
      owner,
      repo,
      pull_number,
      per_page: 100, // Max files to fetch
    });

    return files;
  } catch (error) {
    console.error('Error fetching PR files:', error.message);
    
    // Handle rate limiting
    if (error.status === 403 && error.response?.headers['x-ratelimit-remaining'] === '0') {
      const resetTime = error.response.headers['x-ratelimit-reset'];
      const resetDate = new Date(resetTime * 1000);
      throw new Error(`GitHub API rate limit exceeded. Resets at ${resetDate.toISOString()}`);
    }
    
    throw error;
  }
}

/**
 * Get pull request details
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @param {number} pull_number - Pull request number
 * @returns {Object} - Pull request data
 */
export async function getPullRequestDetails(owner, repo, pull_number) {
  try {
    const { data: pr } = await octokit.pulls.get({
      owner,
      repo,
      pull_number,
    });

    return {
      title: pr.title,
      description: pr.body,
      author: pr.user.login,
      state: pr.state,
      created_at: pr.created_at,
      updated_at: pr.updated_at,
      additions: pr.additions,
      deletions: pr.deletions,
      changed_files: pr.changed_files,
    };
  } catch (error) {
    console.error('Error fetching PR details:', error.message);
    throw error;
  }
}

/**
 * Post a review comment on a pull request
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @param {number} pull_number - Pull request number
 * @param {string} body - Comment body (markdown supported)
 * @returns {Object} - Created comment data
 */
export async function postPullRequestComment(owner, repo, pull_number, body) {
  try {
    const { data: comment } = await octokit.issues.createComment({
      owner,
      repo,
      issue_number: pull_number, // PRs are issues in GitHub API
      body,
    });

    return comment;
  } catch (error) {
    console.error('Error posting PR comment:', error.message);
    throw error;
  }
}

/**
 * Format review as GitHub comment
 * @param {Object} review - Review object from Claude
 * @param {Object} prInfo - Pull request information
 * @returns {string} - Formatted markdown comment
 */
export function formatReviewComment(review, prInfo) {
  const { overall_score, summary, critical_issues, high_priority, suggestions, positive_notes } = review;

  // Determine emoji based on score
  let scoreEmoji = '✅';
  if (overall_score < 50) scoreEmoji = '❌';
  else if (overall_score < 70) scoreEmoji = '⚠️';
  else if (overall_score < 85) scoreEmoji = '👍';

  let comment = `## 🤖 ViCode AI Review\n\n`;
  comment += `**Overall Score:** ${scoreEmoji} **${overall_score}/100**\n\n`;
  comment += `${summary}\n\n`;

  // Critical issues
  if (critical_issues && critical_issues.length > 0) {
    comment += `### 🚨 Critical Issues\n\n`;
    critical_issues.forEach((issue, idx) => {
      comment += `${idx + 1}. **${issue.file}** (Line ${issue.line || 'N/A'})\n`;
      comment += `   - **Category:** ${issue.category}\n`;
      comment += `   - **Issue:** ${issue.issue}\n`;
      comment += `   - **Suggestion:** ${issue.suggestion}\n\n`;
    });
  }

  // High priority
  if (high_priority && high_priority.length > 0) {
    comment += `### ⚠️ High Priority\n\n`;
    high_priority.forEach((issue, idx) => {
      comment += `${idx + 1}. **${issue.file}** (Line ${issue.line || 'N/A'})\n`;
      comment += `   - **Category:** ${issue.category}\n`;
      comment += `   - **Issue:** ${issue.issue}\n`;
      comment += `   - **Suggestion:** ${issue.suggestion}\n\n`;
    });
  }

  // Suggestions
  if (suggestions && suggestions.length > 0 && suggestions.length <= 5) {
    comment += `### 💡 Suggestions\n\n`;
    suggestions.slice(0, 5).forEach((issue, idx) => {
      comment += `${idx + 1}. **${issue.file}** - ${issue.issue}\n`;
    });
    comment += `\n`;
  }

  // Positive notes
  if (positive_notes && positive_notes.length > 0) {
    comment += `### ✨ What's Good\n\n`;
    positive_notes.forEach((note, idx) => {
      comment += `- ${note}\n`;
    });
    comment += `\n`;
  }

  comment += `---\n`;
  comment += `*Powered by [ViCode AI](https://vicode.app) • [Report Issue](https://github.com/vicode/vicode/issues)*`;

  return comment;
}

/**
 * Filter files to review (skip lock files, build artifacts, etc.)
 * @param {Array} files - Array of file objects
 * @returns {Array} - Filtered files
 */
export function filterFilesToReview(files) {
  const skipPatterns = [
    /package-lock\.json$/,
    /yarn\.lock$/,
    /pnpm-lock\.yaml$/,
    /Gemfile\.lock$/,
    /Cargo\.lock$/,
    /composer\.lock$/,
    /^dist\//,
    /^build\//,
    /^\.next\//,
    /^out\//,
    /^coverage\//,
    /\.min\.js$/,
    /\.min\.css$/,
    /\.map$/,
    /^node_modules\//,
    /^vendor\//,
    /\.md$/i,  // Skip all markdown files
    /^docs\//i,  // Skip docs folder
  ];

  return files.filter(file => {
    // Skip if matches any skip pattern
    if (skipPatterns.some(pattern => pattern.test(file.filename))) {
      return false;
    }

    // Skip binary files
    if (file.status === 'removed' || !file.patch) {
      return false;
    }

    return true;
  });
}

/**
 * Prioritize files for analysis
 * Always analyze: auth, security, payment, API files first
 * @param {Array} files - Array of file objects
 * @returns {Array} - Prioritized files
 */
export function prioritizeFiles(files) {
  const highPriorityPatterns = [
    /auth/i,
    /password/i,
    /payment/i,
    /stripe/i,
    /billing/i,
    /api/i,
    /security/i,
    /session/i,
    /token/i,
    /crypto/i,
  ];

  const critical = [];
  const normal = [];

  files.forEach(file => {
    const isCritical = highPriorityPatterns.some(pattern => 
      pattern.test(file.filename)
    );

    if (isCritical) {
      critical.push(file);
    } else {
      normal.push(file);
    }
  });

  // Sort critical files by size (smaller first for faster analysis)
  critical.sort((a, b) => {
    const sizeA = (a.additions || 0) + (a.deletions || 0);
    const sizeB = (b.additions || 0) + (b.deletions || 0);
    return sizeA - sizeB;
  });

  // Sort normal files by size
  normal.sort((a, b) => {
    const sizeA = (a.additions || 0) + (a.deletions || 0);
    const sizeB = (b.additions || 0) + (b.deletions || 0);
    return sizeA - sizeB;
  });

  // Return critical files first, then normal files
  return [...critical, ...normal];
}

/**
 * Calculate total lines changed
 * @param {Array} files - Array of file objects
 * @returns {number} - Total lines changed
 */
export function calculateTotalLines(files) {
  return files.reduce((total, file) => {
    return total + (file.additions || 0) + (file.deletions || 0);
  }, 0);
}

/**
 * Limit files to review based on line count
 * For large PRs, analyze only top 10 most important files
 * @param {Array} files - Array of file objects
 * @param {number} maxLines - Maximum lines to review
 * @returns {Array} - Limited files
 */
export async function limitFilesToReview(files, maxLines = 1000) {
  const filteredFiles = filterFilesToReview(files);
  const prioritizedFiles = prioritizeFiles(filteredFiles);
  
  let totalLines = 0;
  const limitedFiles = [];
  
  for (const file of prioritizedFiles) {
    const fileLines = file.additions + file.deletions;
    
    if (totalLines + fileLines <= maxLines) {
      totalLines += fileLines;
      limitedFiles.push(file);
    } else {
      // If we're over the limit, stop adding files
      break;
    }
  }
  
  console.log(`📊 Limited to ${limitedFiles.length}/${files.length} files (${totalLines}/${calculateTotalLines(files)} lines)`);
  
  // Log which files were included/excluded for transparency
  if (limitedFiles.length < files.length) {
    console.log(`   ✅ Included: ${limitedFiles.map(f => f.filename).join(', ')}`);
    const excluded = files.filter(f => !limitedFiles.find(lf => lf.filename === f.filename));
    console.log(`   ❌ Excluded: ${excluded.map(f => f.filename).join(', ')}`);
  }
  
  return limitedFiles;
}

/**
 * Create a webhook for a repository
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @param {string} webhookUrl - Webhook URL endpoint
 * @param {string} secret - Webhook secret
 * @returns {Object} - Created webhook data
 */
export async function createRepositoryWebhook(owner, repo, webhookUrl, secret) {
  try {
    console.log(`🔗 Creating webhook for ${owner}/${repo}`);
    console.log(`   URL: ${webhookUrl}`);
    
    const { data: webhook } = await octokit.repos.createWebhook({
      owner,
      repo,
      name: 'web',
      config: {
        url: webhookUrl,
        content_type: 'json',
        secret: secret,
        insecure_ssl: '0'
      },
      events: ['pull_request'],
      active: true
    });
    
    console.log(`✅ Webhook created successfully: ${webhook.id}`);
    return webhook;
  } catch (error) {
    console.error(`❌ Error creating webhook for ${owner}/${repo}:`, error.message);
    
    // Handle specific GitHub API errors
    if (error.status === 422) {
      // Webhook already exists or validation error
      if (error.message.includes('already exists')) {
        console.log(`⚠️  Webhook already exists for ${owner}/${repo}`);
        return { id: 'existing', message: 'Webhook already exists' };
      }
    }
    
    if (error.status === 403) {
      console.error(`❌ No permission to create webhook for ${owner}/${repo}`);
      throw new Error('No permission to create webhook. Ensure the GitHub App has webhook permissions.');
    }
    
    throw error;
  }
}

/**
 * List webhooks for a repository
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @returns {Array} - Array of webhooks
 */
export async function listRepositoryWebhooks(owner, repo) {
  try {
    const { data: webhooks } = await octokit.repos.listWebhooks({
      owner,
      repo
    });
    
    return webhooks;
  } catch (error) {
    console.error(`❌ Error listing webhooks for ${owner}/${repo}:`, error.message);
    throw error;
  }
}

/**
 * Delete a webhook for a repository
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @param {number} webhook_id - Webhook ID
 * @returns {boolean} - Success status
 */
export async function deleteRepositoryWebhook(owner, repo, webhook_id) {
  try {
    console.log(`🗑️  Deleting webhook ${webhook_id} for ${owner}/${repo}`);
    
    await octokit.repos.deleteWebhook({
      owner,
      repo,
      hook_id: webhook_id
    });
    
    console.log(`✅ Webhook deleted successfully`);
    return true;
  } catch (error) {
    console.error(`❌ Error deleting webhook ${webhook_id} for ${owner}/${repo}:`, error.message);
    throw error;
  }
}
