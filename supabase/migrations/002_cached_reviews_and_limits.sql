-- Create cached_reviews table for storing AI review cache
CREATE TABLE IF NOT EXISTS cached_reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  content_hash VARCHAR(64) UNIQUE NOT NULL,
  review_data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accessed_count INTEGER DEFAULT 0,
  last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for fast hash lookups
CREATE INDEX IF NOT EXISTS idx_cached_reviews_hash ON cached_reviews(content_hash);

-- Index for cleanup of old caches
CREATE INDEX IF NOT EXISTS idx_cached_reviews_created_at ON cached_reviews(created_at);

-- Create reviews table for tracking user review counts
CREATE TABLE IF NOT EXISTS reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  repo_name VARCHAR(255) NOT NULL,
  pr_number INTEGER NOT NULL,
  pr_title TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  issues_count INTEGER DEFAULT 0,
  analysis JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for counting daily reviews per user
CREATE INDEX IF NOT EXISTS idx_reviews_user_date ON reviews(user_id, created_at);

-- Index for repository queries
CREATE INDEX IF NOT EXISTS idx_reviews_repo ON reviews(repo_name, pr_number);

-- Add tier column to profiles table if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='profiles' AND column_name='tier') THEN
    ALTER TABLE profiles ADD COLUMN tier VARCHAR(20) DEFAULT 'starter';
  END IF;
END $$;

-- Create function to increment cache access counter
CREATE OR REPLACE FUNCTION increment_cache_access()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE cached_reviews 
  SET accessed_count = accessed_count + 1,
      last_accessed_at = NOW()
  WHERE content_hash = NEW.content_hash;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update cache stats when accessed
CREATE TRIGGER on_cache_accessed
AFTER INSERT ON cached_reviews
FOR EACH ROW
EXECUTE FUNCTION increment_cache_access();

-- Function to clean up old cached reviews (older than 90 days)
CREATE OR REPLACE FUNCTION cleanup_old_cache()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM cached_reviews
  WHERE created_at < NOW() - INTERVAL '90 days'
    AND accessed_count < 2;
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Row Level Security (RLS) policies
ALTER TABLE cached_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Cached reviews are readable by all authenticated users" ON cached_reviews;
DROP POLICY IF EXISTS "Only service role can insert cached reviews" ON cached_reviews;
DROP POLICY IF EXISTS "Users can view their own reviews" ON reviews;
DROP POLICY IF EXISTS "Only service role can insert reviews" ON reviews;

-- Cached reviews are accessible to authenticated users
CREATE POLICY "Cached reviews are readable by all authenticated users"
ON cached_reviews FOR SELECT
TO authenticated
USING (true);

-- Only service role can write cached reviews
CREATE POLICY "Only service role can insert cached reviews"
ON cached_reviews FOR INSERT
TO service_role
WITH CHECK (true);

-- Users can view their own reviews
CREATE POLICY "Users can view their own reviews"
ON reviews FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Only service role can insert reviews
CREATE POLICY "Only service role can insert reviews"
ON reviews FOR INSERT
TO service_role
WITH CHECK (true);

-- Grant necessary permissions
GRANT SELECT ON cached_reviews TO authenticated;
GRANT SELECT ON reviews TO authenticated;
GRANT ALL ON cached_reviews TO service_role;
GRANT ALL ON reviews TO service_role;

-- Add helpful comments
COMMENT ON TABLE cached_reviews IS 'Stores cached AI code reviews to save tokens and reduce costs';
COMMENT ON TABLE reviews IS 'Tracks user review history for rate limiting and analytics. repo_name format: owner/repo';
COMMENT ON COLUMN profiles.tier IS 'User subscription tier: starter, pro, or enterprise';
