import express from 'express';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-key';
const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Get aggregate statistics
 * GET /api/stats/summary
 * Returns:
 * - total_reviews
 * - avg_score
 * - total_issues_found
 * - reviews_this_week
 */
router.get('/summary', async (req, res) => {
  try {
    console.log('📊 Fetching review statistics');

    // Get total reviews
    const { count: totalReviews, error: countError } = await supabase
      .from('reviews')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      console.error('❌ Error counting reviews:', countError);
      return res.status(500).json({ 
        error: 'Failed to fetch statistics',
        message: countError.message 
      });
    }

    // Get all reviews with analysis for calculations
    const { data: reviews, error: reviewsError } = await supabase
      .from('reviews')
      .select('analysis, issues_count, created_at')
      .order('created_at', { ascending: false });

    if (reviewsError) {
      console.error('❌ Error fetching reviews for stats:', reviewsError);
      return res.status(500).json({ 
        error: 'Failed to fetch statistics',
        message: reviewsError.message 
      });
    }

    // Calculate average score
    let totalScore = 0;
    let scoredReviews = 0;
    reviews.forEach(review => {
      const score = review.analysis?.overall_score;
      if (score !== undefined && score !== null) {
        totalScore += score;
        scoredReviews++;
      }
    });
    const avgScore = scoredReviews > 0 ? Math.round(totalScore / scoredReviews) : 0;

    // Calculate total issues found
    const totalIssues = reviews.reduce((sum, review) => {
      return sum + (review.issues_count || 0);
    }, 0);

    // Calculate reviews this week
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const reviewsThisWeek = reviews.filter(review => {
      const reviewDate = new Date(review.created_at);
      return reviewDate >= oneWeekAgo;
    }).length;

    const stats = {
      total_reviews: totalReviews || 0,
      avg_score: avgScore,
      total_issues_found: totalIssues,
      reviews_this_week: reviewsThisWeek
    };

    console.log('✅ Statistics calculated:', stats);

    return res.status(200).json({
      success: true,
      stats
    });

  } catch (error) {
    console.error('❌ Error in GET /api/stats/summary:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
});

export default router;
