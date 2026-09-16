import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-key';

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.warn('⚠️ Missing Supabase credentials in environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Save a code review to the database
 * @param {Object} reviewData - Review data to save
 * @returns {Object} - Saved review record
 */
export async function saveReview(reviewData) {
  const {
    user_id,
    repo_name,
    pr_number,
    pr_title,
    status = 'completed',
    issues_count,
    analysis,
  } = reviewData;

  try {
    const { data, error } = await supabase
      .from('reviews')
      .insert({
        user_id,
        repo_name,
        pr_number,
        pr_title,
        status,
        issues_count,
        analysis,
      })
      .select()
      .single();

    if (error) throw error;

    // Update user analytics
    await updateUserAnalytics(user_id, {
      prs_reviewed: 1,
      issues_found: issues_count,
      time_saved_hours: 0.5, // Estimate 30 minutes saved per review
    });

    // Update repository stats
    await updateRepositoryStats(user_id, repo_name);

    return data;
  } catch (error) {
    console.error('Error saving review:', error);
    throw error;
  }
}

/**
 * Get reviews for a user
 * @param {string} user_id - User ID
 * @param {number} limit - Number of reviews to fetch
 * @returns {Array} - Array of review records
 */
export async function getUserReviews(user_id, limit = 50) {
  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('user_id', user_id)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching reviews:', error);
    throw error;
  }
}

/**
 * Get user's connected repositories
 * @param {string} user_id - User ID
 * @returns {Array} - Array of repository records
 */
export async function getUserRepositories(user_id) {
  try {
    const { data, error } = await supabase
      .from('repositories')
      .select('*')
      .eq('user_id', user_id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching repositories:', error);
    throw error;
  }
}

/**
 * Connect a new repository
 * @param {Object} repoData - Repository data
 * @returns {Object} - Created repository record
 */
export async function connectRepository(repoData) {
  const { user_id, name, url, status = 'active' } = repoData;

  try {
    // Check if repository already exists
    const { data: existing } = await supabase
      .from('repositories')
      .select('id')
      .eq('user_id', user_id)
      .eq('name', name)
      .single();

    if (existing) {
      throw new Error('Repository already connected');
    }

    const { data, error } = await supabase
      .from('repositories')
      .insert({
        user_id,
        name,
        url,
        status,
        prs_count: 0,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error connecting repository:', error);
    throw error;
  }
}

/**
 * Update user analytics incrementally
 * @param {string} user_id - User ID
 * @param {Object} updates - Analytics updates
 */
async function updateUserAnalytics(user_id, updates) {
  try {
    // Get current analytics
    const { data: current } = await supabase
      .from('user_analytics')
      .select('*')
      .eq('user_id', user_id)
      .single();

    if (!current) {
      // Create if doesn't exist
      await supabase
        .from('user_analytics')
        .insert({
          user_id,
          prs_reviewed: updates.prs_reviewed || 0,
          issues_found: updates.issues_found || 0,
          time_saved_hours: updates.time_saved_hours || 0,
          code_quality_score: 85, // Default score
        });
    } else {
      // Increment existing values
      await supabase
        .from('user_analytics')
        .update({
          prs_reviewed: current.prs_reviewed + (updates.prs_reviewed || 0),
          issues_found: current.issues_found + (updates.issues_found || 0),
          time_saved_hours: current.time_saved_hours + (updates.time_saved_hours || 0),
        })
        .eq('user_id', user_id);
    }
  } catch (error) {
    console.error('Error updating user analytics:', error);
    // Don't throw - analytics update shouldn't fail the main operation
  }
}

/**
 * Update repository statistics
 * @param {string} user_id - User ID
 * @param {string} repo_name - Repository name
 */
async function updateRepositoryStats(user_id, repo_name) {
  try {
    const { data: repo } = await supabase
      .from('repositories')
      .select('*')
      .eq('user_id', user_id)
      .eq('name', repo_name)
      .single();

    if (repo) {
      await supabase
        .from('repositories')
        .update({
          prs_count: repo.prs_count + 1,
          last_review_at: new Date().toISOString(),
        })
        .eq('id', repo.id);
    }
  } catch (error) {
    console.error('Error updating repository stats:', error);
    // Don't throw - stats update shouldn't fail the main operation
  }
}

/**
 * Get repository by name for a user
 * @param {string} user_id - User ID
 * @param {string} repo_name - Repository name
 * @returns {Object|null} - Repository record or null
 */
export async function getRepositoryByName(user_id, repo_name) {
  try {
    const { data, error } = await supabase
      .from('repositories')
      .select('*')
      .eq('user_id', user_id)
      .eq('name', repo_name)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  } catch (error) {
    console.error('Error fetching repository:', error);
    return null;
  }
}

/**
 * Get GitHub repository (selected/monitored) by full_name for a user
 * Looks up in github_repositories table which stores selections from onboarding
 * @param {string} user_id - User ID
 * @param {string} repo_full_name - Repository full name (owner/repo)
 * @returns {Object|null} - Repository record or null
 */
export async function getGithubRepositoryByFullName(user_id, repo_full_name) {
  try {
    const { data, error } = await supabase
      .from('github_repositories')
      .select('*')
      .eq('user_id', user_id)
      .eq('full_name', repo_full_name)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  } catch (error) {
    console.error('Error fetching GitHub repository:', error);
    return null;
  }
}

/**
 * Get GitHub repository by owner and name for a user (fallback)
 * @param {string} user_id
 * @param {string} owner_login
 * @param {string} name
 * @returns {Object|null}
 */
export async function getGithubRepoByOwnerAndName(user_id, owner_login, name) {
  try {
    const { data, error } = await supabase
      .from('github_repositories')
      .select('*')
      .eq('user_id', user_id)
      .eq('owner_login', owner_login)
      .eq('name', name)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  } catch (error) {
    console.error('Error fetching GitHub repository by owner/name:', error);
    return null;
  }
}
