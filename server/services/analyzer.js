import Anthropic from '@anthropic-ai/sdk';
import crypto from 'crypto';
import { generateCodeReviewPrompt, parseClaudeResponse, generateTestAnalysisPrompt } from '../utils/prompts.js';
import { 
  getPullRequestFiles, 
  getPullRequestDetails, 
  limitFilesToReview, 
  calculateTotalLines,
  prioritizeFiles
} from './github.js';
import { supabase } from '../config/supabase.js';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || 'placeholder-anthropic-key',
});

const MAX_LINES = 1000; // Cost control
const MAX_TOKENS = 2000; // Response limit
const MAX_INPUT_TOKENS = 15000; // Before truncation
const TOKENS_PER_LINE = 4; // Estimate: 1 line ≈ 4 tokens

// User tier limits
const TIER_LIMITS = {
  starter: { reviewsPerDay: 10 },
  pro: { reviewsPerDay: 50 },
  enterprise: { reviewsPerDay: -1 } // unlimited
};

/**
 * Check if user has exceeded their daily review limit
 * @param {string} userId - User ID
 * @param {string} tier - User tier (starter, pro, enterprise)
 * @returns {Promise<{allowed: boolean, remaining: number}>}
 */
async function checkUserLimit(userId, tier = 'starter') {
  const limit = TIER_LIMITS[tier]?.reviewsPerDay ?? TIER_LIMITS.starter.reviewsPerDay;
  
  if (limit === -1) {
    return { allowed: true, remaining: -1 }; // unlimited
  }

  try {
    // Get today's review count from Supabase
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
      .from('reviews')
      .select('id', { count: 'exact' })
      .eq('user_id', userId)
      .gte('created_at', today.toISOString());

    if (error) {
      console.error('Error checking user limit:', error);
      return { allowed: true, remaining: limit }; // Allow on error
    }

    const count = data?.length || 0;
    const remaining = Math.max(0, limit - count);

    return {
      allowed: count < limit,
      remaining,
      used: count,
      limit
    };
  } catch (error) {
    console.error('Error checking user limit:', error);
    return { allowed: true, remaining: limit }; // Allow on error
  }
}

/**
 * Calculate hash of file content for caching
 * @param {Array} files - Array of file objects
 * @returns {string} - SHA256 hash
 */
function calculateFilesHash(files) {
  const content = files
    .map(f => `${f.filename}:${f.sha}:${f.patch}`)
    .sort()
    .join('|');
  return crypto.createHash('sha256').update(content).digest('hex');
}

/**
 * Check if review is cached in Supabase
 * @param {string} hash - Content hash
 * @returns {Promise<Object|null>} - Cached review or null
 */
async function getCachedReview(hash) {
  try {
    const { data, error } = await supabase
      .from('cached_reviews')
      .select('*')
      .eq('content_hash', hash)
      .single();

    if (error || !data) {
      return null;
    }

    // Check if cache is still fresh (e.g., 30 days)
    const cacheAge = Date.now() - new Date(data.created_at).getTime();
    const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days

    if (cacheAge > maxAge) {
      return null;
    }

    return data.review_data;
  } catch (error) {
    console.error('Error fetching cached review:', error);
    return null;
  }
}

/**
 * Save review to cache in Supabase
 * @param {string} hash - Content hash
 * @param {Object} review - Review data
 */
async function cacheReview(hash, review) {
  try {
    await supabase
      .from('cached_reviews')
      .upsert({
        content_hash: hash,
        review_data: review,
        created_at: new Date().toISOString()
      });
  } catch (error) {
    console.error('Error caching review:', error);
  }
}

/**
 * Estimate token count for files
 * @param {Array} files - Array of file objects
 * @returns {number} - Estimated token count
 */
function estimateTokens(files) {
  let totalLines = 0;
  
  files.forEach(file => {
    if (file.patch) {
      totalLines += file.patch.split('\n').length;
    }
  });

  // Add overhead for file metadata
  const metadataTokens = files.length * 50;
  
  return (totalLines * TOKENS_PER_LINE) + metadataTokens;
}

/**
 * Truncate files to fit within token limit
 * @param {Array} files - Array of file objects
 * @param {number} maxTokens - Maximum tokens allowed
 * @returns {Array} - Truncated files
 */
function truncateFiles(files, maxTokens) {
  const prioritized = prioritizeFiles(files);
  const result = [];
  let currentTokens = 0;

  for (const file of prioritized) {
    const fileTokens = estimateTokens([file]);
    
    if (currentTokens + fileTokens <= maxTokens) {
      result.push(file);
      currentTokens += fileTokens;
    } else {
      // Truncate this file's patch to fit
      const remainingTokens = maxTokens - currentTokens;
      const remainingLines = Math.floor(remainingTokens / TOKENS_PER_LINE);
      
      if (remainingLines > 10) {
        const lines = file.patch.split('\n');
        const truncated = lines.slice(0, remainingLines).join('\n');
        result.push({
          ...file,
          patch: truncated + '\n\n... (truncated)',
          truncated: true
        });
      }
      break;
    }
  }

  return result;
}
const PREFERRED_MODELS = [
  process.env.CLAUDE_MODEL, // user-provided preference, if any
  'claude-haiku-4-5', // Latest Claude 4.5 Haiku (cheapest)
  'claude-3-5-haiku-20241022', // Fallback to Claude 3.5 Haiku
].filter(Boolean);

async function callClaudeWithFallback(prompt, maxTokens) {
  let lastErr;
  for (const model of PREFERRED_MODELS) {
    try {
      const resp = await anthropic.messages.create({
        model,
        max_tokens: maxTokens,
        messages: [
          { role: 'user', content: prompt },
        ],
      });
      return { response: resp, model };
    } catch (err) {
      lastErr = err;
      const isNotFound = err?.status === 404 || (typeof err?.message === 'string' && err.message.includes('not_found'));
      if (isNotFound) {
        console.warn(`Model ${model} not available, trying next fallback...`);
        continue;
      }
      // For other errors (401, 429, etc.), stop and bubble up
      throw err;
    }
  }
  throw lastErr || new Error('No valid Claude model available');
}

/**
 * Analyze a pull request with Claude AI
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @param {number} pull_number - Pull request number
 * @param {string} userId - User ID for rate limiting
 * @param {string} tier - User tier (starter, pro, enterprise)
 * @returns {Object} - Analysis result
 */
export async function analyzePullRequest(owner, repo, pull_number, userId = null, tier = 'starter') {
  try {
    // 1. Check user limits first
    if (userId) {
      const limitCheck = await checkUserLimit(userId, tier);
      
      if (!limitCheck.allowed) {
        return {
          success: false,
          error: 'limit_exceeded',
          message: `Daily review limit exceeded. You've used ${limitCheck.used}/${limitCheck.limit} reviews today. ${tier === 'starter' ? 'Upgrade to Pro for 50 reviews/day!' : 'Limit resets at midnight.'}`,
          limit: limitCheck.limit,
          used: limitCheck.used,
          tier
        };
      }
    }

    // 2. Fetch PR details and files
    const [prDetails, allFiles] = await Promise.all([
      getPullRequestDetails(owner, repo, pull_number),
      getPullRequestFiles(owner, repo, pull_number),
    ]);

    // 3. Filter and prioritize files
    const filesToReview = await limitFilesToReview(allFiles, MAX_LINES);

    if (filesToReview.length === 0) {
      return {
        success: false,
        error: 'no_reviewable_files',
        message: 'No reviewable files found (only lock files, build artifacts, etc.)',
      };
    }

    // 4. Calculate hash for caching
    const contentHash = calculateFilesHash(filesToReview);
    
    // 5. Check cache first (FREE!)
    const cachedReview = await getCachedReview(contentHash);
    if (cachedReview) {
      console.log(`✅ Cache hit for PR #${pull_number} - returning cached review (FREE!)`);
      return {
        success: true,
        review: cachedReview,
        prDetails,
        filesReviewed: filesToReview.length,
        totalFiles: allFiles.length,
        linesReviewed: calculateTotalLines(filesToReview),
        cached: true,
        tokensUsed: 0 // Free!
      };
    }

    // 6. Estimate tokens BEFORE calling Claude
    const estimatedTokens = estimateTokens(filesToReview);
    console.log(`Estimated input tokens: ${estimatedTokens}`);

    // 7. Truncate if necessary
    let finalFiles = filesToReview;
    let wasTruncated = false;
    
    if (estimatedTokens > MAX_INPUT_TOKENS) {
      console.log(`⚠️ Estimated tokens (${estimatedTokens}) exceeds limit (${MAX_INPUT_TOKENS}). Truncating...`);
      finalFiles = truncateFiles(filesToReview, MAX_INPUT_TOKENS);
      wasTruncated = true;
    }

    // Check total lines after truncation
    const totalLines = calculateTotalLines(finalFiles);
    
    if (totalLines > MAX_LINES) {
      return {
        success: false,
        error: 'pr_too_large',
        message: `This PR has ${totalLines} lines changed. Please break it into smaller PRs (max ${MAX_LINES} lines).`,
        totalLines,
        maxLines: MAX_LINES,
      };
    }

    // 8. Generate prompt
    const prompt = generateCodeReviewPrompt(
      {
        title: prDetails.title,
        description: prDetails.description,
        author: prDetails.author,
        repo: `${owner}/${repo}`,
      },
      finalFiles
    );

    // 9. Call Claude API
    console.log(`Analyzing PR #${pull_number} in ${owner}/${repo}...`);
    const { response } = await callClaudeWithFallback(prompt, MAX_TOKENS);

    // 10. Parse response
    const reviewText = response.content[0].text;
    const review = parseClaudeResponse(reviewText);

    // 11. Cache the review for future use
    await cacheReview(contentHash, review);

    // 12. Calculate issues count
    const issuesCount = 
      (review.critical_issues?.length || 0) +
      (review.high_priority?.length || 0) +
      (review.suggestions?.length || 0);

    return {
      success: true,
      review,
      prDetails,
      filesReviewed: finalFiles.length,
      totalFiles: allFiles.length,
      linesReviewed: calculateTotalLines(finalFiles),
      issuesCount,
      tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
      wasTruncated,
      cached: false
    };
  } catch (error) {
    console.error('Error analyzing PR:', error);

    // Handle specific errors
    if (error.status === 429) {
      return {
        success: false,
        error: 'rate_limit',
        message: 'Claude API rate limit exceeded. Please try again later.',
      };
    }

    if (error.status === 401) {
      return {
        success: false,
        error: 'invalid_api_key',
        message: 'Invalid Anthropic API key.',
      };
    }

    return {
      success: false,
      error: 'analysis_failed',
      message: error.message || 'Failed to analyze pull request',
    };
  }
}

/**
 * Get raw Claude text for arbitrary prompts (utility for auto-fix/diff generation)
 */
export async function generateRawClaudeText(prompt, maxTokens = 1200) {
  const { response } = await callClaudeWithFallback(prompt, maxTokens);
  return response.content?.[0]?.text || '';
}

/**
 * Analyze a code snippet (for testing)
 * @param {string} code - Code snippet
 * @param {string} language - Programming language
 * @returns {Object} - Analysis result
 */
export async function analyzeCodeSnippet(code, language = 'javascript') {
  try {
    const prompt = generateTestAnalysisPrompt(code, language);

    const { response } = await callClaudeWithFallback(prompt, 1000);

    const reviewText = response.content[0].text;
    const review = parseClaudeResponse(reviewText);

    return {
      success: true,
      review,
      tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
    };
  } catch (error) {
    console.error('Error analyzing code snippet:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}
