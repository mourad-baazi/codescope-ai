-- GitHub Integration Tables for CodeScopeAI
-- Run this in your Supabase SQL Editor after the main database_setup.sql

-- =====================================================
-- 1. GITHUB INSTALLATIONS TABLE
-- =====================================================
-- Stores GitHub App installation data for each user
CREATE TABLE IF NOT EXISTS public.github_installations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  installation_id BIGINT NOT NULL UNIQUE, -- GitHub installation ID
  account_id BIGINT NOT NULL, -- GitHub account/org ID
  account_login TEXT NOT NULL, -- GitHub username/org name
  account_type TEXT NOT NULL CHECK (account_type IN ('User', 'Organization')),
  app_id BIGINT NOT NULL, -- GitHub App ID
  target_type TEXT NOT NULL CHECK (target_type IN ('User', 'Organization')),
  permissions JSONB, -- App permissions granted
  events JSONB, -- Webhook events subscribed to
  single_file_name TEXT, -- If app has single file access
  repository_selection TEXT NOT NULL CHECK (repository_selection IN ('all', 'selected')),
  access_tokens_url TEXT,
  repositories_url TEXT,
  html_url TEXT,
  suspended_at TIMESTAMPTZ,
  suspended_by JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.github_installations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for github_installations
CREATE POLICY "Users can view their own GitHub installations"
  ON public.github_installations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own GitHub installations"
  ON public.github_installations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own GitHub installations"
  ON public.github_installations FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own GitHub installations"
  ON public.github_installations FOR DELETE
  USING (auth.uid() = user_id);

-- Trigger to update updated_at
CREATE TRIGGER update_github_installations_updated_at
  BEFORE UPDATE ON public.github_installations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 2. GITHUB REPOSITORIES TABLE
-- =====================================================
-- Stores user's selected GitHub repositories for monitoring
CREATE TABLE IF NOT EXISTS public.github_repositories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  installation_id UUID NOT NULL REFERENCES public.github_installations(id) ON DELETE CASCADE,
  github_repo_id BIGINT NOT NULL, -- GitHub repository ID
  name TEXT NOT NULL, -- Repository name (e.g., "my-repo")
  full_name TEXT NOT NULL, -- Full name (e.g., "username/my-repo")
  owner_login TEXT NOT NULL, -- Repository owner username
  owner_id BIGINT NOT NULL, -- Repository owner GitHub ID
  private BOOLEAN NOT NULL DEFAULT false,
  html_url TEXT NOT NULL,
  clone_url TEXT,
  ssh_url TEXT,
  default_branch TEXT DEFAULT 'main',
  language TEXT, -- Primary language
  description TEXT,
  topics TEXT[], -- Repository topics/tags
  is_monitored BOOLEAN NOT NULL DEFAULT true, -- Whether to monitor this repo
  webhook_id BIGINT, -- GitHub webhook ID if webhook is set up
  last_webhook_delivery TIMESTAMPTZ, -- Last successful webhook delivery
  monitoring_enabled_at TIMESTAMPTZ DEFAULT NOW(),
  monitoring_disabled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure unique repo per installation
  UNIQUE(installation_id, github_repo_id)
);

-- Enable RLS
ALTER TABLE public.github_repositories ENABLE ROW LEVEL SECURITY;

-- RLS Policies for github_repositories
CREATE POLICY "Users can view their own GitHub repositories"
  ON public.github_repositories FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own GitHub repositories"
  ON public.github_repositories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own GitHub repositories"
  ON public.github_repositories FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own GitHub repositories"
  ON public.github_repositories FOR DELETE
  USING (auth.uid() = user_id);

-- Trigger to update updated_at
CREATE TRIGGER update_github_repositories_updated_at
  BEFORE UPDATE ON public.github_repositories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 3. USER ONBOARDING STATUS TABLE
-- =====================================================
-- Tracks user's onboarding progress through the GitHub integration flow
CREATE TABLE IF NOT EXISTS public.user_onboarding (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  step TEXT NOT NULL DEFAULT 'welcome' CHECK (step IN ('welcome', 'connect_github', 'select_repos', 'setup_complete', 'completed')),
  github_connected BOOLEAN NOT NULL DEFAULT false,
  repos_selected BOOLEAN NOT NULL DEFAULT false,
  setup_completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.user_onboarding ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_onboarding
CREATE POLICY "Users can view their own onboarding status"
  ON public.user_onboarding FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own onboarding status"
  ON public.user_onboarding FOR UPDATE
  USING (auth.uid() = user_id);

-- Trigger to update updated_at
CREATE TRIGGER update_user_onboarding_updated_at
  BEFORE UPDATE ON public.user_onboarding
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 4. AUTOMATIC ONBOARDING CREATION
-- =====================================================
-- Create onboarding entry when a new user signs up
CREATE OR REPLACE FUNCTION create_user_onboarding()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_onboarding (user_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created_onboarding
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_onboarding();

-- =====================================================
-- 5. INDEXES FOR PERFORMANCE
-- =====================================================
-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_github_installations_user_id ON public.github_installations(user_id);
CREATE INDEX IF NOT EXISTS idx_github_installations_installation_id ON public.github_installations(installation_id);
CREATE INDEX IF NOT EXISTS idx_github_repositories_user_id ON public.github_repositories(user_id);
CREATE INDEX IF NOT EXISTS idx_github_repositories_installation_id ON public.github_repositories(installation_id);
CREATE INDEX IF NOT EXISTS idx_github_repositories_github_repo_id ON public.github_repositories(github_repo_id);
CREATE INDEX IF NOT EXISTS idx_github_repositories_is_monitored ON public.github_repositories(is_monitored);
CREATE INDEX IF NOT EXISTS idx_user_onboarding_user_id ON public.user_onboarding(user_id);
CREATE INDEX IF NOT EXISTS idx_user_onboarding_step ON public.user_onboarding(step);
