import express from 'express';
import { getUserReviews } from '../services/supabase.js';
import { analyzeCodeSnippet } from '../services/analyzer.js';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

// Initialize Supabase client (server-side)
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-key';
const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Get user's review history
 * GET /api/reviews?user_id=xxx&limit=50
 * 
 * OR get all reviews for dashboard (no user_id)
 * GET /api/reviews?limit=50&offset=0
 */
router.get('/', async (req, res) => {
  try {
    const { user_id, limit = 50, offset = 0 } = req.query;

    // If user_id is provided, get user-specific reviews
    if (user_id) {
      const reviews = await getUserReviews(user_id, parseInt(limit));

      return res.status(200).json({
        success: true,
        count: reviews.length,
        reviews,
      });
    }

    // Otherwise, get all reviews for dashboard
    console.log(`📊 Fetching all reviews (limit: ${limit}, offset: ${offset})`);

    const { data: reviews, error, count } = await supabase
      .from('reviews')
      .select(`
        id,
        repo_name,
        pr_number,
        pr_title,
        status,
        issues_count,
        created_at,
        analysis
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1);

    if (error) {
      console.error('❌ Error fetching reviews:', error);
      return res.status(500).json({ 
        error: 'Failed to fetch reviews',
        message: error.message 
      });
    }

    // Format reviews for response
    const formattedReviews = reviews.map(review => {
      // Extract score from analysis JSON
      const score = review.analysis?.overall_score || 0;
      
      // Split repo_name into owner/repo
      const [repo_owner, repo] = review.repo_name.split('/');

      return {
        id: review.id,
        repo_name: repo || review.repo_name,
        repo_owner: repo_owner || 'unknown',
        pr_number: review.pr_number,
        pr_title: review.pr_title,
        score: score,
        issues_found: review.issues_count || 0,
        status: review.status,
        created_at: review.created_at
      };
    });

    console.log(`✅ Fetched ${formattedReviews.length} reviews`);

    return res.status(200).json({
      success: true,
      reviews: formattedReviews,
      total: count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

  } catch (error) {
    console.error('Error fetching reviews:', error);
    return res.status(500).json({
      error: 'Failed to fetch reviews',
      message: error.message,
    });
  }
});

/**
 * Test analysis endpoint (for debugging)
 * POST /api/reviews/test-analysis
 * Body: { code, language }
 */
router.post('/test-analysis', async (req, res) => {
  try {
    const { code, language = 'javascript' } = req.body;

    if (!code) {
      return res.status(400).json({
        error: 'Missing required field: code',
      });
    }

    // Limit code length
    if (code.length > 5000) {
      return res.status(400).json({
        error: 'Code snippet too long',
        message: 'Maximum 5000 characters allowed',
      });
    }

    const result = await analyzeCodeSnippet(code, language);

    if (!result.success) {
      return res.status(500).json({
        error: 'Analysis failed',
        message: result.error,
      });
    }

    return res.status(200).json({
      success: true,
      review: result.review,
      tokensUsed: result.tokensUsed,
    });

  } catch (error) {
    console.error('Error in test analysis:', error);
    return res.status(500).json({
      error: 'Test analysis failed',
      message: error.message,
    });
  }
});

/**
 * Get single review with full analysis
 * GET /api/reviews/:id
 * For detail view
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`🔍 Fetching review: ${id}`);

    const { data: review, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ 
          error: 'Review not found',
          message: `No review found with id: ${id}` 
        });
      }
      console.error('❌ Error fetching review:', error);
      return res.status(500).json({ 
        error: 'Failed to fetch review',
        message: error.message 
      });
    }

    // Format review for response
    const [repo_owner, repo] = review.repo_name.split('/');
    const score = review.analysis?.overall_score || 0;

    const formattedReview = {
      id: review.id,
      repo_name: repo || review.repo_name,
      repo_owner: repo_owner || 'unknown',
      pr_number: review.pr_number,
      pr_title: review.pr_title,
      score: score,
      issues_found: review.issues_count || 0,
      status: review.status,
      created_at: review.created_at,
      updated_at: review.updated_at,
      analysis: review.analysis // Full analysis JSON
    };

    console.log(`✅ Fetched review: ${id}`);

    return res.status(200).json({
      success: true,
      review: formattedReview
    });

  } catch (error) {
    console.error('❌ Error in GET /api/reviews/:id:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

export default router;
