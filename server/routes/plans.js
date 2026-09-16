import express from 'express';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-key';
const supabase = createClient(supabaseUrl, supabaseKey);

// GET /api/plans - Get all available plans
router.get('/', async (req, res) => {
  try {
    const { data: plans, error } = await supabase
      .from('plans')
      .select('*')
      .eq('is_active', true)
      .order('sort_order');

    if (error) throw error;

    res.json({ plans });
  } catch (error) {
    console.error('Error fetching plans:', error);
    res.status(500).json({ error: 'Failed to fetch plans' });
  }
});

// GET /api/plans/usage/:user_id - Get user's current usage and plan
router.get('/usage/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;

    // Get user usage with plan details
    const { data: usage, error: usageError } = await supabase
      .from('user_usage')
      .select(`
        *,
        plans!user_usage_current_plan_fkey (
          name,
          display_name,
          description,
          price_monthly,
          price_yearly,
          features,
          limits
        )
      `)
      .eq('user_id', user_id)
      .single();

    if (usageError) {
      if (usageError.code === 'PGRST116') {
        // User usage not found, create it
        const { data: newUsage, error: createError } = await supabase
          .from('user_usage')
          .insert({ user_id, current_plan: 'free' })
          .select(`
            *,
            plans!user_usage_current_plan_fkey (
              name,
              display_name,
              description,
              price_monthly,
              price_yearly,
              features,
              limits
            )
          `)
          .single();

        if (createError) throw createError;
        return res.json({ usage: newUsage });
      }
      throw usageError;
    }

    // Calculate usage percentages
    const planLimits = usage.plans.limits;
    const usagePercentages = {
      ai_reviews: planLimits.ai_reviews_per_month === -1 ? 0 : 
        Math.round((usage.ai_reviews_used / planLimits.ai_reviews_per_month) * 100),
      repositories: planLimits.repositories === -1 ? 0 :
        Math.round((usage.repositories_connected / planLimits.repositories) * 100)
    };

    res.json({ 
      usage,
      usage_percentages: usagePercentages,
      days_until_reset: Math.ceil((new Date(usage.period_end) - new Date()) / (1000 * 60 * 60 * 24))
    });
  } catch (error) {
    console.error('Error fetching user usage:', error);
    res.status(500).json({ error: 'Failed to fetch user usage' });
  }
});

// POST /api/plans/change - Change user's plan
router.post('/change', async (req, res) => {
  try {
    const { user_id, new_plan, billing_cycle = 'monthly' } = req.body;

    if (!user_id || !new_plan) {
      return res.status(400).json({ error: 'User ID and new plan are required' });
    }

    // Verify the plan exists
    const { data: plan, error: planError } = await supabase
      .from('plans')
      .select('name')
      .eq('name', new_plan)
      .eq('is_active', true)
      .single();

    if (planError || !plan) {
      return res.status(400).json({ error: 'Invalid plan selected' });
    }

    // Get current usage to preserve previous plan info
    const { data: currentUsage, error: currentError } = await supabase
      .from('user_usage')
      .select('current_plan')
      .eq('user_id', user_id)
      .single();

    if (currentError) {
      return res.status(404).json({ error: 'User usage not found' });
    }

    // Update user's plan
    const { data: updatedUsage, error: updateError } = await supabase
      .from('user_usage')
      .update({
        current_plan: new_plan,
        billing_cycle,
        previous_plan: currentUsage.current_plan,
        plan_changed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('user_id', user_id)
      .select(`
        *,
        plans!user_usage_current_plan_fkey (
          name,
          display_name,
          description,
          price_monthly,
          price_yearly,
          features,
          limits
        )
      `)
      .single();

    if (updateError) throw updateError;

    res.json({ 
      success: true, 
      usage: updatedUsage,
      message: `Successfully upgraded to ${plan.name} plan`
    });
  } catch (error) {
    console.error('Error changing user plan:', error);
    res.status(500).json({ error: 'Failed to change plan' });
  }
});

// POST /api/plans/increment-usage - Increment AI review usage
router.post('/increment-usage', async (req, res) => {
  try {
    const { user_id, type = 'ai_review' } = req.body;

    if (!user_id) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    if (type === 'ai_review') {
      // Use the database function to safely increment usage
      const { data, error } = await supabase.rpc('increment_ai_review_usage', {
        p_user_id: user_id
      });

      if (error) throw error;

      if (!data) {
        return res.status(429).json({ 
          error: 'Usage limit exceeded',
          message: 'You have reached your monthly AI review limit. Please upgrade your plan.'
        });
      }

      res.json({ success: true, message: 'Usage incremented successfully' });
    } else {
      res.status(400).json({ error: 'Invalid usage type' });
    }
  } catch (error) {
    console.error('Error incrementing usage:', error);
    res.status(500).json({ error: 'Failed to increment usage' });
  }
});

// GET /api/plans/analytics/:user_id - Get user analytics
router.get('/analytics/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;

    // Get user usage stats
    const { data: usage, error: usageError } = await supabase
      .from('user_usage')
      .select('*')
      .eq('user_id', user_id)
      .single();

    if (usageError) throw usageError;

    // Get repository count
    const { data: repos, error: reposError } = await supabase
      .from('github_repositories')
      .select('id')
      .eq('user_id', user_id)
      .eq('is_monitored', true);

    if (reposError) throw reposError;

    // Get recent reviews count (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: recentReviews, error: reviewsError } = await supabase
      .from('reviews')
      .select('id')
      .eq('user_id', user_id)
      .gte('created_at', thirtyDaysAgo.toISOString());

    if (reviewsError) throw reviewsError;

    const analytics = {
      current_period: {
        ai_reviews_used: usage.ai_reviews_used,
        repositories_connected: repos?.length || 0,
        prs_reviewed: usage.total_prs_reviewed,
        issues_found: usage.total_issues_found
      },
      all_time: {
        total_ai_reviews: usage.total_ai_reviews,
        total_repositories: usage.total_repositories,
        total_prs: usage.total_prs_lifetime,
        total_issues: usage.total_issues_lifetime
      },
      recent: {
        reviews_last_30_days: recentReviews?.length || 0
      },
      period_info: {
        period_start: usage.period_start,
        period_end: usage.period_end,
        days_remaining: Math.ceil((new Date(usage.period_end) - new Date()) / (1000 * 60 * 60 * 24))
      }
    };

    res.json({ analytics });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

export default router;
