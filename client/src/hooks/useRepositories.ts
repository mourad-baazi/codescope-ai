import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export interface Repository {
  id: string;
  user_id: string;
  name: string;
  url: string;
  status: 'active' | 'paused' | 'error';
  prs_count: number;
  last_review_at?: string;
  created_at: string;
  updated_at: string;
}

export function useRepositories() {
  const { user } = useAuth();
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setRepositories([]);
      setLoading(false);
      return;
    }

    fetchRepositories();
  }, [user]);

  const fetchRepositories = async () => {
    try {
      const { data, error } = await supabase
        .from('repositories')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRepositories(data || []);
    } catch (error) {
      console.error('Error fetching repositories:', error);
    } finally {
      setLoading(false);
    }
  };

  return {
    repositories,
    loading,
    refetch: fetchRepositories,
  };
}
