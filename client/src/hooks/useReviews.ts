import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';

export interface Review {
  id: string;
  user_id: string;
  repo_name: string;
  pr_number: number;
  pr_title: string;
  status: string;
  issues_count: number;
  analysis: {
    score: number;
    summary: string;
    issues: Array<{
      type: string;
      severity: string;
      file: string;
      line: number;
      message: string;
      suggestion: string;
    }>;
    files_analyzed: number;
    lines_analyzed: number;
  } | null;
  created_at: string;
  updated_at: string;
}

export function useReviews(limit: number = 10, offset: number = 0) {
  const { user } = useAuth();

  return useQuery<Review[]>({
    queryKey: ['reviews', user?.id, limit, offset],
    queryFn: async () => {
      const response = await fetch(`/api/reviews?user_id=${user?.id}&limit=${limit}&offset=${offset}`);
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
}

export function useReview(id: string) {
  return useQuery<Review>({
    queryKey: ['review', id],
    queryFn: async () => {
      const response = await fetch(`/api/reviews/${id}`);
      if (!response.ok) {
        console.error('Review detail API error:', response.status, response.statusText);
        throw new Error('Failed to fetch review');
      }
      const result = await response.json();
      // Return the review from the response
      return result.review || result;
    },
    enabled: !!id,
  });
}
