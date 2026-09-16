import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';

export interface DashboardStats {
  prs_reviewed: number;
  issues_found: number;
  time_saved_hours: number;
  code_quality_score: number;
}

export interface Review {
  id: string;
  user_id: string;
  repo_name: string;
  pr_number: number;
  pr_title: string;
  status: 'completed' | 'in_progress' | 'failed';
  issues_count: number;
  created_at: string;
  updated_at: string;
}

export function useAnalytics() {
  const { user } = useAuth();

  const { data: stats = {
    prs_reviewed: 0,
    issues_found: 0,
    time_saved_hours: 0,
    code_quality_score: 0
  }, isLoading: statsLoading } = useQuery({
    queryKey: ['stats', user?.id],
    queryFn: async () => {
      const response = await fetch(`/api/stats/summary?user_id=${user?.id}`);
      if (!response.ok) {
        console.error('Stats API error:', response.status, response.statusText);
        throw new Error('Failed to fetch stats');
      }
      const result = await response.json();
      
      // Extract stats from response
      const data = result.stats || result;
      
      // Calculate additional metrics
      return {
        prs_reviewed: data.total_reviews || 0,
        issues_found: data.total_issues_found || 0,
        time_saved_hours: Math.round((data.total_reviews || 0) * 2.5), // Estimate 2.5h saved per review
        code_quality_score: data.avg_score || 0
      };
    },
    enabled: !!user,
  });

  const { data: reviewsData, isLoading: reviewsLoading } = useQuery({
    queryKey: ['reviews', user?.id],
    queryFn: async () => {
      const response = await fetch(`/api/reviews?user_id=${user?.id}&limit=5`);
      if (!response.ok) {
        console.error('Reviews API error:', response.status, response.statusText);
        throw new Error('Failed to fetch reviews');
      }
      const result = await response.json();
      // Return the reviews array from the response
      return result.reviews || [];
    },
    enabled: !!user,
  });

  return {
    stats,
    recentReviews: reviewsData || [],
    loading: statsLoading || reviewsLoading,
  };
}
