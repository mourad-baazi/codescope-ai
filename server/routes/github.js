import express from 'express';
import { createClient } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';
import { postPullRequestComment, formatReviewComment, getPullRequestFiles, createRepositoryWebhook } from '../services/github.js';
const router = express.Router();

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-key';
const supabase = createClient(supabaseUrl, supabaseKey);

// GitHub App configuration
const GITHUB_APP_ID = process.env.GITHUB_APP_ID;
const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;
const GITHUB_PRIVATE_KEY = process.env.GITHUB_PRIVATE_KEY;
const GITHUB_WEBHOOK_SECRET = process.env.GITHUB_WEBHOOK_SECRET;
// App slug for GitHub App URLs (must match the slug in https://github.com/settings/apps)
const GITHUB_APP_SLUG = process.env.GITHUB_APP_SLUG || 'codescopeai-dev';

// Cache for app slug to avoid repeated API calls
let appSlugCache = null;

async function getAppSlug() {
  // Prefer explicit env var if provided
  if (GITHUB_APP_SLUG) return GITHUB_APP_SLUG;
  if (appSlugCache) return appSlugCache;

  // Fallback: fetch app details from GitHub API
  const appJwt = generateJWT();
  const resp = await fetch('https://api.github.com/app', {
    headers: {
      'Authorization': `Bearer ${appJwt}`,
      'Accept': 'application/vnd.github+json',
      'User-Agent': 'CodeScopeAI'
    }
  });
  if (!resp.ok) {
    throw new Error(`Failed to fetch GitHub App details: ${resp.status} ${resp.statusText}`);
  }
  const app = await resp.json();
  appSlugCache = app.slug;
  return app.slug;
}

// Helper function to get GitHub App JWT
function generateJWT() {
  try {
    console.log(`[GitHub] Generating JWT with App ID: ${GITHUB_APP_ID}`);
    console.log(`[GitHub] Private key available: ${GITHUB_PRIVATE_KEY ? 'Yes' : 'No'}`);
    console.log(`[GitHub] Private key starts with: ${GITHUB_PRIVATE_KEY ? GITHUB_PRIVATE_KEY.substring(0, 50) + '...' : 'N/A'}`);
    
    const now = Math.floor(Date.now() / 1000);
    
    const payload = {
      iat: now - 60, // Issued 60 seconds in the past to allow for clock drift
      exp: now + (8 * 60), // Expires in 8 minutes (safer than 10)
      iss: parseInt(GITHUB_APP_ID) // Ensure it's a number
    };
    
    console.log(`[GitHub] JWT payload:`, payload);
    
    // Clean up private key format
    let privateKey = GITHUB_PRIVATE_KEY;
    if (privateKey && !privateKey.includes('\n')) {
      // If private key doesn't have line breaks, it might be on one line
      privateKey = privateKey.replace(/\\n/g, '\n');
    }
    
    const token = jwt.sign(payload, privateKey, { algorithm: 'RS256' });
    console.log(`[GitHub] Generated JWT successfully`);
    return token;
  } catch (error) {
    console.error(`[GitHub] Error generating JWT:`, error);
    throw error;
  }
}



// Helper function to get installation access token
async function getInstallationAccessToken(installationId) {
  try {
    console.log(`[GitHub] Getting access token for installation ${installationId}`);
    const jwt = generateJWT();
    console.log(`[GitHub] Generated JWT token (first 20 chars): ${jwt.substring(0, 20)}...`);
    
    const response = await fetch(`https://api.github.com/app/installations/${installationId}/access_tokens`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${jwt}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'ViCode'
      }
    });
    
    const responseText = await response.text();
    console.log(`[GitHub] Token response status: ${response.status}, body: ${responseText}`);
    
    if (!response.ok) {
      throw new Error(`Failed to get installation access token: ${response.status} ${response.statusText}. Response: ${responseText}`);
    }
    
    const data = JSON.parse(responseText);
    console.log(`[GitHub] Successfully obtained access token`);
    return data.token;
  } catch (error) {
    console.error(`[GitHub] Error getting installation access token:`, error);
    throw error;
  }
}

// GET /api/github/debug - Diagnostic endpoint for GitHub App authentication
router.get('/debug', async (req, res) => {
  try {
    const diagnostics = {
      timestamp: new Date().toISOString(),
      config: {
        app_id: GITHUB_APP_ID || 'MISSING',
        client_id: GITHUB_CLIENT_ID || 'MISSING', 
        private_key_available: !!GITHUB_PRIVATE_KEY,
        private_key_format: GITHUB_PRIVATE_KEY ? (GITHUB_PRIVATE_KEY.includes('BEGIN') ? 'PEM' : 'Unknown') : 'N/A',
        webhook_secret_available: !!GITHUB_WEBHOOK_SECRET,
        app_slug: GITHUB_APP_SLUG || 'MISSING'
      },
      tests: []
    };

    // Test 1: JWT Generation
    try {
      const jwt = generateJWT();
      diagnostics.tests.push({
        name: 'JWT Generation',
        status: 'PASS',
        message: 'JWT generated successfully',
        jwt_sample: jwt.substring(0, 20) + '...'
      });
    } catch (error) {
      diagnostics.tests.push({
        name: 'JWT Generation',
        status: 'FAIL',
        message: error.message,
        error: error.toString()
      });
    }

    // Test 2: GitHub App API Test
    try {
      const jwt = generateJWT();
      const response = await fetch('https://api.github.com/app', {
        headers: {
          'Authorization': `Bearer ${jwt}`,
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'ViCode'
        }
      });
      
      if (response.ok) {
        const appData = await response.json();
        diagnostics.tests.push({
          name: 'GitHub App API Access',
          status: 'PASS',
          message: `App authenticated successfully: ${appData.name}`,
          app_name: appData.name,
          app_id: appData.id
        });
      } else {
        const errorText = await response.text();
        diagnostics.tests.push({
          name: 'GitHub App API Access',
          status: 'FAIL',
          message: `HTTP ${response.status}: ${response.statusText}`,
          error_response: errorText
        });
      }
    } catch (error) {
      diagnostics.tests.push({
        name: 'GitHub App API Access',
        status: 'FAIL',
        message: error.message,
        error: error.toString()
      });
    }

    // Test 3: Check user installations in database
    const { user_id } = req.query;
    if (user_id) {
      try {
        const { data: installations, error } = await supabase
          .from('github_installations')
          .select('*')
          .eq('user_id', user_id);
          
        diagnostics.tests.push({
          name: 'User Installations',
          status: error ? 'FAIL' : 'PASS',
          message: error ? error.message : `Found ${installations?.length || 0} installation(s)`,
          installations: installations || []
        });
        
        // Test 4: Installation access token (if installation exists)
        if (installations && installations.length > 0) {
          try {
            const installation = installations[0];
            const accessToken = await getInstallationAccessToken(installation.installation_id);
            diagnostics.tests.push({
              name: 'Installation Access Token',
              status: 'PASS',
              message: `Successfully obtained access token for installation ${installation.installation_id}`,
              installation_id: installation.installation_id
            });
          } catch (error) {
            diagnostics.tests.push({
              name: 'Installation Access Token',
              status: 'FAIL',
              message: error.message,
              error: error.toString()
            });
          }
        }
      } catch (error) {
        diagnostics.tests.push({
          name: 'User Installations',
          status: 'FAIL',
          message: error.message,
          error: error.toString()
        });
      }
    }

    res.json({ success: true, diagnostics });
  } catch (error) {
    console.error('[GitHub Debug] Error:', error);
    res.status(500).json({ error: 'Diagnostic failed', details: error.message });
  }
});

// GET /api/github/auth-url - Get GitHub App installation URL
router.get('/auth-url', async (req, res) => {
  try {
    const { user_id } = req.query;
    
    if (!user_id) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    
    // Generate state parameter for security
    const state = Buffer.from(JSON.stringify({ user_id, timestamp: Date.now() })).toString('base64');
    
    // GitHub App installation URL using the app slug
    const slug = await getAppSlug();
    const authUrl = `https://github.com/apps/${slug}/installations/new?state=${state}`;
    
    res.json({ auth_url: authUrl });
  } catch (error: any) {
    console.error('Error generating GitHub auth URL:', error);
    res.status(500).json({ 
      error: 'Failed to generate auth URL',
      details: error?.message || String(error)
    });
  }
});

// GET /api/github/callback - Handle GitHub App installation callback (Setup URL)
router.get('/callback', async (req, res) => {
  try {
    const { installation_id, setup_action, state } = req.query;

    if (!installation_id || !state) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    // Decode and validate state
    let stateData;
    try {
      stateData = JSON.parse(Buffer.from(String(state), 'base64').toString());
    } catch (error) {
      return res.status(400).json({ error: 'Invalid state parameter' });
    }

    const { user_id } = stateData;

    // Get installation details from GitHub
    const jwt = generateJWT();
    const installationResponse = await fetch(`https://api.github.com/app/installations/${installation_id}`, {
      headers: {
        'Authorization': `Bearer ${jwt}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'ViCode'
      }
    });

    if (!installationResponse.ok) {
      throw new Error(`Failed to get installation details: ${installationResponse.statusText}`);
    }

    const installation = await installationResponse.json();

    // Save or update installation in database
    const { data: existingInstallation, error: checkError } = await supabase
      .from('github_installations')
      .select('id')
      .eq('user_id', user_id)
      .eq('installation_id', installation_id)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      throw checkError;
    }

    if (existingInstallation) {
      const { error: updateError } = await supabase
        .from('github_installations')
        .update({
          account_id: installation.account.id,
          account_login: installation.account.login,
          account_type: installation.account.type,
          app_id: installation.app_id,
          target_type: installation.target_type,
          permissions: installation.permissions,
          events: installation.events,
          single_file_name: installation.single_file_name,
          repository_selection: installation.repository_selection,
          access_tokens_url: installation.access_tokens_url,
          repositories_url: installation.repositories_url,
          html_url: installation.html_url,
          suspended_at: installation.suspended_at,
          suspended_by: installation.suspended_by,
          updated_at: new Date().toISOString()
        })
        .eq('id', existingInstallation.id);
      if (updateError) throw updateError;
    } else {
      const { error: insertError } = await supabase
        .from('github_installations')
        .insert({
          user_id,
          installation_id: installation.id,
          account_id: installation.account.id,
          account_login: installation.account.login,
          account_type: installation.account.type,
          app_id: installation.app_id,
          target_type: installation.target_type,
          permissions: installation.permissions,
          events: installation.events,
          single_file_name: installation.single_file_name,
          repository_selection: installation.repository_selection,
          access_tokens_url: installation.access_tokens_url,
          repositories_url: installation.repositories_url,
          html_url: installation.html_url,
          suspended_at: installation.suspended_at,
          suspended_by: installation.suspended_by
        });
    if (insertError) {
      console.error('[GitHub Callback] Installation insert error:', insertError);
      throw new Error(`Database error saving installation: ${insertError.message}`);
    }
    }

    // Upsert onboarding status so it works whether row pre-exists or not
    const { error: onboardingError } = await supabase
      .from('user_onboarding')
      .upsert({
        user_id: user_id,
        step: 'select_repos',
        github_connected: true,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });

    if (onboardingError) {
      console.error('[GitHub Callback] Onboarding update error:', onboardingError);
      throw new Error(`Database error updating onboarding: ${onboardingError.message}`);
    }

    // Redirect to next step in onboarding
    return res.redirect('/onboarding/select-repos');
  } catch (error: any) {
    console.error('Error handling GitHub GET callback:', error);
    return res.status(500).json({ 
      error: 'Failed to process GitHub installation',
      details: error?.message || String(error)
    });
  }
});

// POST /api/github/callback - Handle GitHub App installation callback
router.post('/callback', async (req, res) => {
  try {
    const { installation_id, setup_action, state } = req.body;
    
    if (!installation_id || !state) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }
    
    // Decode and validate state
    let stateData;
    try {
      stateData = JSON.parse(Buffer.from(state, 'base64').toString());
    } catch (error) {
      return res.status(400).json({ error: 'Invalid state parameter' });
    }
    
    const { user_id } = stateData;
    
    // Get installation details from GitHub
    const jwt = generateJWT();
    const installationResponse = await fetch(`https://api.github.com/app/installations/${installation_id}`, {
      headers: {
        'Authorization': `Bearer ${jwt}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'ViCode'
      }
    });
    
    if (!installationResponse.ok) {
      throw new Error(`Failed to get installation details: ${installationResponse.statusText}`);
    }
    
    const installation = await installationResponse.json();
    
    // Save installation to database
    const { data: existingInstallation, error: checkError } = await supabase
      .from('github_installations')
      .select('id')
      .eq('user_id', user_id)
      .eq('installation_id', installation_id)
      .single();
    
    if (checkError && checkError.code !== 'PGRST116') {
      throw checkError;
    }
    
    if (existingInstallation) {
      // Update existing installation
      const { error: updateError } = await supabase
        .from('github_installations')
        .update({
          account_id: installation.account.id,
          account_login: installation.account.login,
          account_type: installation.account.type,
          app_id: installation.app_id,
          target_type: installation.target_type,
          permissions: installation.permissions,
          events: installation.events,
          single_file_name: installation.single_file_name,
          repository_selection: installation.repository_selection,
          access_tokens_url: installation.access_tokens_url,
          repositories_url: installation.repositories_url,
          html_url: installation.html_url,
          suspended_at: installation.suspended_at,
          suspended_by: installation.suspended_by,
          updated_at: new Date().toISOString()
        })
        .eq('id', existingInstallation.id);
      
      if (updateError) throw updateError;
    } else {
      // Create new installation
      const { error: insertError } = await supabase
        .from('github_installations')
        .insert({
          user_id,
          installation_id: installation.id,
          account_id: installation.account.id,
          account_login: installation.account.login,
          account_type: installation.account.type,
          app_id: installation.app_id,
          target_type: installation.target_type,
          permissions: installation.permissions,
          events: installation.events,
          single_file_name: installation.single_file_name,
          repository_selection: installation.repository_selection,
          access_tokens_url: installation.access_tokens_url,
          repositories_url: installation.repositories_url,
          html_url: installation.html_url,
          suspended_at: installation.suspended_at,
          suspended_by: installation.suspended_by
        });
      
      if (insertError) throw insertError;
    }
    
    // Update user onboarding status
    const { error: onboardingError } = await supabase
      .from('user_onboarding')
      .update({
        step: 'select_repos',
        github_connected: true,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', user_id);
    
    if (onboardingError) throw onboardingError;
    
    res.json({ 
      success: true, 
      installation_id,
      next_step: 'select_repos'
    });
  } catch (error) {
    console.error('Error handling GitHub callback:', error);
    res.status(500).json({ 
      error: 'Failed to process GitHub installation',
      details: error.message || String(error)
    });
  }
});

// GET /api/github/repositories - Get user's GitHub repositories
router.get('/repositories', async (req, res) => {
  try {
    const { user_id } = req.query;
    
    if (!user_id) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    
    // Get user's GitHub installation
    const { data: installation, error: installationError } = await supabase
      .from('github_installations')
      .select('*')
      .eq('user_id', user_id)
      .single();
    
    if (installationError) {
      return res.status(404).json({ error: 'GitHub installation not found' });
    }
    
    // Get installation access token
    const accessToken = await getInstallationAccessToken(installation.installation_id);
    
    // Fetch repositories from GitHub
    const reposResponse = await fetch('https://api.github.com/installation/repositories', {
      headers: {
        'Authorization': `token ${accessToken}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'ViCode'
      }
    });
    
    if (!reposResponse.ok) {
      throw new Error(`Failed to fetch repositories: ${reposResponse.statusText}`);
    }
    
    const reposData = await reposResponse.json();
    
    // Get already selected repositories
    const { data: selectedRepos, error: selectedError } = await supabase
      .from('github_repositories')
      .select('github_repo_id, is_monitored')
      .eq('user_id', user_id);
    
    if (selectedError) throw selectedError;
    
    const selectedRepoIds = new Set(selectedRepos?.map(repo => repo.github_repo_id) || []);
    
    // Format repositories with selection status
    const repositories = reposData.repositories.map(repo => ({
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      owner: repo.owner.login,
      private: repo.private,
      html_url: repo.html_url,
      description: repo.description,
      language: repo.language,
      topics: repo.topics || [],
      default_branch: repo.default_branch,
      is_selected: selectedRepoIds.has(repo.id),
      is_monitored: selectedRepos?.find(r => r.github_repo_id === repo.id)?.is_monitored || false
    }));
    
    res.json({ repositories });
  } catch (error) {
    console.error('Error fetching repositories:', error);
    res.status(500).json({ error: 'Failed to fetch repositories' });
  }
});

// POST /api/github/repositories/select - Save selected repositories
router.post('/repositories/select', async (req, res) => {
  try {
    const { user_id, repository_ids } = req.body;
    
    if (!user_id || !Array.isArray(repository_ids)) {
      return res.status(400).json({ error: 'User ID and repository IDs are required' });
    }
    
    // Get user's GitHub installation
    const { data: installation, error: installationError } = await supabase
      .from('github_installations')
      .select('*')
      .eq('user_id', user_id)
      .single();
    
    if (installationError) {
      return res.status(404).json({ error: 'GitHub installation not found' });
    }
    
    // Get installation access token
    const accessToken = await getInstallationAccessToken(installation.installation_id);
    
    // Fetch repository details from GitHub
    const repositories = [];
    for (const repoId of repository_ids) {
      const repoResponse = await fetch(`https://api.github.com/repositories/${repoId}`, {
        headers: {
          'Authorization': `token ${accessToken}`,
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'ViCode'
        }
      });
      
      if (repoResponse.ok) {
        const repo = await repoResponse.json();
        repositories.push(repo);
      }
    }
    
    // Remove existing repositories for this user
    const { error: deleteError } = await supabase
      .from('github_repositories')
      .delete()
      .eq('user_id', user_id);
    
    if (deleteError) throw deleteError;
    
    // Insert selected repositories
    if (repositories.length > 0) {
      const repoInserts = repositories.map(repo => ({
        user_id,
        installation_id: installation.id,
        github_repo_id: repo.id,
        name: repo.name,
        full_name: repo.full_name,
        owner_login: repo.owner.login,
        owner_id: repo.owner.id,
        private: repo.private,
        html_url: repo.html_url,
        clone_url: repo.clone_url,
        ssh_url: repo.ssh_url,
        default_branch: repo.default_branch,
        language: repo.language,
        description: repo.description,
        topics: repo.topics || [],
        is_monitored: true
      }));
      
      const { error: insertError } = await supabase
        .from('github_repositories')
        .insert(repoInserts);
      
      if (insertError) throw insertError;
      
      // Create webhooks for the selected repositories
      const webhookUrl = `${process.env.FRONTEND_URL || 'https://your-domain.com'}/api/webhook/github`;
      const webhookSecret = process.env.GITHUB_WEBHOOK_SECRET;
      
      if (webhookSecret && repositories.length > 0) {
        console.log(`🔗 Creating webhooks for ${repositories.length} repositories...`);
        
        for (const repo of repositories) {
          try {
            await createRepositoryWebhook(
              repo.owner.login,
              repo.name,
              webhookUrl,
              webhookSecret
            );
            console.log(`✅ Webhook created for ${repo.full_name}`);
          } catch (webhookError) {
            console.error(`⚠️  Failed to create webhook for ${repo.full_name}:`, webhookError.message);
            // Continue with other repositories even if one fails
          }
        }
      } else {
        console.log('⚠️  Webhook secret not configured or no repositories selected - skipping webhook creation');
      }
    }
    
    // Update user onboarding status
    const { error: onboardingError } = await supabase
      .from('user_onboarding')
      .update({
        step: 'setup_complete',
        repos_selected: true,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', user_id);
    
    if (onboardingError) throw onboardingError;
    
    res.json({ 
      success: true, 
      repositories_count: repositories.length,
      next_step: 'setup_complete'
    });
  } catch (error) {
    console.error('Error saving selected repositories:', error);
    res.status(500).json({ error: 'Failed to save selected repositories' });
  }
});

// POST /api/github/setup/complete - Mark setup as complete
router.post('/setup/complete', async (req, res) => {
  try {
    const { user_id } = req.body;
    
    if (!user_id) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    
    // Update user onboarding status
    const { error: onboardingError } = await supabase
      .from('user_onboarding')
      .update({
        step: 'completed',
        setup_completed: true,
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('user_id', user_id);
    
    if (onboardingError) throw onboardingError;
    
    res.json({ 
      success: true,
      message: 'GitHub integration setup completed successfully'
    });
  } catch (error) {
    console.error('Error completing setup:', error);
    res.status(500).json({ error: 'Failed to complete setup' });
  }
});

// GET /api/github/status - Get user's GitHub integration status
router.get('/status', async (req, res) => {
  try {
    const { user_id } = req.query;
    
    if (!user_id) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    
    // Get onboarding status
    const { data: onboarding, error: onboardingError } = await supabase
      .from('user_onboarding')
      .select('*')
      .eq('user_id', user_id)
      .single();
    
    if (onboardingError && onboardingError.code !== 'PGRST116') {
      throw onboardingError;
    }
    
    // Get GitHub installation
    const { data: installation, error: installationError } = await supabase
      .from('github_installations')
      .select('*')
      .eq('user_id', user_id)
      .single();
    
    // Get selected repositories count
    const { data: repositories, error: reposError } = await supabase
      .from('github_repositories')
      .select('id')
      .eq('user_id', user_id);
    
    res.json({
      onboarding: onboarding || { step: 'welcome', github_connected: false, repos_selected: false, setup_completed: false },
      github_connected: !!installation,
      installation: installation || null,
      repositories_count: repositories?.length || 0
    });
  } catch (error) {
    console.error('Error getting GitHub status:', error);
    res.status(500).json({ error: 'Failed to get GitHub status' });
  }
});

export default router;
