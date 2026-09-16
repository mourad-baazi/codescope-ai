import express from 'express';
import { verifyWebhookMiddleware } from '../utils/verifyWebhook.js';
import { analyzePullRequest } from '../services/analyzer.js';
import { postPullRequestComment, formatReviewComment, getPullRequestFiles } from '../services/github.js';
import { saveReview, getGithubRepositoryByFullName, getGithubRepoByOwnerAndName } from '../services/supabase.js';
import { autoFixService } from '../services/autofix.js';
import { securityAnalyzer } from '../services/security.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// Minimal helpers to obtain an installation access token for GitHub API
function generateJWT(appId = process.env.GITHUB_APP_ID, privateKeyRaw = process.env.GITHUB_PRIVATE_KEY) {
  const now = Math.floor(Date.now() / 1000);
  const payload = { iat: now - 60, exp: now + (8 * 60), iss: parseInt(appId, 10) };
  let privateKey = privateKeyRaw;
  if (privateKey && !privateKey.includes('\n')) {
    privateKey = privateKey.replace(/\\n/g, '\n');
  }
  return jwt.sign(payload, privateKey, { algorithm: 'RS256' });
}

async function getInstallationAccessToken(installationId) {
  const tokenJwt = generateJWT();
  const resp = await fetch(`https://api.github.com/app/installations/${installationId}/access_tokens`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${tokenJwt}`,
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'ViCode'
    }
  });
  if (!resp.ok) {
    const body = await resp.text();
    throw new Error(`Failed to get installation token: ${resp.status} ${resp.statusText} :: ${body}`);
  }
  const data = await resp.json();
  return data.token;
}

/**
 * GitHub webhook endpoint
 * POST /api/webhook/github
 *
 * Receives and processes Pull Request events from GitHub
 * - Verifies GitHub signature for security
 * - Only processes "opened" and "synchronize" PR actions
 * - Fetches PR files and analyzes code with Claude AI
 * - Posts review comment to PR
 * - Saves review to database
 */
router.post('/github', verifyWebhookMiddleware, async (req, res) => {
  try {
    const event = req.headers['x-github-event'];
    const payload = req.body;

    // Only process pull_request events
    if (event !== 'pull_request') {
      console.log(`📭 Event ignored: ${event} (not a pull_request)`);
      return res.status(200).json({ message: 'Event ignored (not a pull_request)' });
    }

    const { action, pull_request, repository } = payload;

    // Validate payload structure
    if (!action || !pull_request || !repository) {
      console.error('❌ Invalid webhook payload structure');
      return res.status(400).json({ error: 'Invalid payload structure' });
    }

    // Only process opened and synchronize actions
    if (!['opened', 'synchronize'].includes(action)) {
      console.log(`📭 Action ignored: ${action}`);
      return res.status(200).json({ message: `Action ignored (${action})` });
    }

    // Extract PR information
    const repo_owner = repository.owner.login;
    const repo_name = repository.name;
    const pr_number = pull_request.number;
    const pr_title = pull_request.title;
    const pr_url = pull_request.html_url;
    const repoFullName = `${repo_owner}/${repo_name}`;

    console.log(`📥 Webhook received: ${action} - ${repoFullName} - PR #${pr_number}`);
    console.log(`   Title: "${pr_title}"`);
    console.log(`   URL: ${pr_url}`);

    // Debug: Log payload structure to see where installation ID is
    console.log('🔍 Debugging payload structure:');
    console.log('   payload.installation:', payload.installation);
    console.log('   repository.id:', repository.id);
    console.log('   Available payload keys:', Object.keys(payload));
    
    // Get installation ID from the payload
    let installation_id = payload.installation?.id;
    
    // If not found in installation, try repository.id (some webhook types use this)
    if (!installation_id && repository.id) {
      console.log('⚠️  Installation ID not found in payload.installation, trying repository.id');
      installation_id = repository.id;
    }
    
    if (!installation_id) {
      console.error('❌ No installation ID found in webhook payload');
      console.error('   Payload keys available:', Object.keys(payload));
      return res.status(400).json({ error: 'No installation ID found' });
    }
    
    console.log('✅ Using installation_id:', installation_id);

    // Find the user who owns this repository through GitHub installation mapping
    let user_id = null;
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
      
      let installation_data = null;
      
      // First, try to find by installation_id if we have it from payload.installation
      if (payload.installation?.id) {
        console.log('🔍 Looking up by installation ID:', payload.installation.id);
        const { data, error } = await supabase
          .from('github_installations')
          .select('user_id')
          .eq('installation_id', payload.installation.id)
          .single();
        
        if (!error && data) {
          installation_data = data;
        }
      }
      
      // If not found by installation_id, try to find by repository owner
      if (!installation_data) {
        console.log('🔍 Looking up by repository owner:', repo_owner);
        const { data, error } = await supabase
          .from('github_installations')
          .select('user_id')
          .eq('account_login', repo_owner)
          .single();
        
        if (!error && data) {
          installation_data = data;
          console.log('✅ Found installation by repository owner');
        }
      }
      
      if (!installation_data) {
        console.error(`❌ No installation found for repository ${repoFullName} or owner ${repo_owner}`);
        return res.status(404).json({ error: 'Installation not found' });
      }

      user_id = installation_data.user_id;
      console.log('✅ Found user_id:', user_id);
      console.log(`👤 Found user ${user_id} for installation ${installation_id}`);
    } catch (dbError) {
      console.error('❌ Database lookup failed:', dbError.message);
      return res.status(500).json({ error: 'Database lookup failed' });
    }

    // Find the repository in our database to verify it's monitored
    let dbRepo = await getGithubRepositoryByFullName(user_id, repoFullName);
    // Fallback: some rows may not have full_name stored consistently
    if (!dbRepo) {
      dbRepo = await getGithubRepoByOwnerAndName(user_id, repo_owner, repo_name);
      if (dbRepo) {
        console.log('✅ Found repository by owner/name fallback');
      }
    }

    if (!dbRepo) {
      console.log(`⚠️  Repository ${repoFullName} not found in database for user ${user_id}`);
      console.log(`   This repository may not be selected for monitoring.`);
      // Log to recent activity as a skipped event so the user can see it
      try {
        await saveReview({
          user_id,
          repo_name: repoFullName,
          pr_number,
          pr_title,
          status: 'skipped',
          issues_count: 0,
        });
        console.log('📝 Logged skipped review (repo not monitored)');
      } catch (e) {
        console.error('❌ Failed logging skipped review:', e.message);
      }
      return res.status(200).json({ message: 'Repository not monitored' });
    }

    if (!dbRepo.is_monitored) {
      console.log(`📭 Repository ${repoFullName} is not monitored - skipping`);
      // Log disabled monitoring event
      try {
        await saveReview({
          user_id,
          repo_name: repoFullName,
          pr_number,
          pr_title,
          status: 'skipped',
          issues_count: 0,
        });
        console.log('📝 Logged skipped review (monitoring disabled)');
      } catch (e) {
        console.error('❌ Failed logging skipped review:', e.message);
      }
      return res.status(200).json({ message: 'Repository monitoring disabled' });
    }

    // Fetch PR files to check size before analysis
    let filesCount = 0;
    let totalLines = 0;

    try {
      const files = await getPullRequestFiles(repo_owner, repo_name, pr_number);
      filesCount = files.length;

      // Calculate total lines from patches
      totalLines = files.reduce((sum, file) => {
        if (file.patch) {
          return sum + file.patch.split('\n').length;
        }
        return sum;
      }, 0);

      console.log(`🔍 Analyzing ${filesCount} files, ${totalLines} lines`);

      // Cost control: Skip if too large
      if (totalLines > 1000) {
        console.log(`⚠️  PR too large (${totalLines} lines > 1000 limit) - skipping analysis`);

        const errorComment = `## 🤖 ViCode AI Review\n\n` +
          `⚠️ **PR Too Large for Analysis**\n\n` +
          `This PR has **${totalLines} lines** changed across **${filesCount} files**.\n\n` +
          `**Cost Control Limit:** Maximum 1000 lines per PR\n\n` +
          `**Tip:** Break your PR into smaller, focused changes for better reviews and faster merges.\n\n` +
          `---\n*Powered by ViCode AI*`;

        await postPullRequestComment(repo_owner, repo_name, pr_number, errorComment);

        // Log too-large event to recent activity
        try {
          await saveReview({
            user_id,
            repo_name: repoFullName,
            pr_number,
            pr_title,
            status: 'skipped',
            issues_count: 0,
          });
          console.log('📝 Logged skipped review (PR too large)');
        } catch (e) {
          console.error('❌ Failed logging skipped (too large):', e.message);
        }

        return res.status(200).json({
          success: false,
          message: 'PR too large for analysis',
          totalLines,
          maxLines: 1000,
          filesCount
        });
      }

    } catch (fetchError) {
      console.error('❌ Error fetching PR files:', fetchError.message);

      // If we can't fetch files, try to continue with analysis anyway
      // The analyzer will handle this
    }

    // Comprehensive Security Analysis and Auto-Fix Workflow
    console.log(`🛡️ Starting comprehensive security analysis...`);
    
    try {
      // Get PR files for analysis
      const prFiles = await getPullRequestFiles(repo_owner, repo_name, pr_number);
      
      // 1. Security Analysis Phase
      console.log(`🔍 Phase 1: Security Analysis`);
      
      // Supply-chain dependency risk analysis
      const supplyChainAnalysis = await securityAnalyzer.analyzeSupplyChainRisk(prFiles, payload);
      
      // Sensitive path detection
      const sensitivePathAnalysis = securityAnalyzer.analyzeSensitivePathAccess(prFiles);
      
      // Insecure code pattern detection
      const vulnerabilityAnalysis = await securityAnalyzer.detectInsecurePatterns(prFiles, payload);
      
      // Performance regression detection
      const performanceAnalysis = await securityAnalyzer.detectPerformanceRegressions(prFiles, payload);
      
      // 2. Traditional Code Quality Analysis
      console.log(`🤖 Phase 2: Code Quality Analysis`);
      const analysisResult = await analyzePullRequest(repo_owner, repo_name, pr_number);
      
      if (!analysisResult.success) {
        console.error(`❌ Code analysis failed: ${analysisResult.error} - ${analysisResult.message}`);
        throw new Error(`Code analysis failed: ${analysisResult.message}`);
      }
      
      // 3. Combine all analysis results
      const comprehensiveAnalysis = {
        codeQuality: analysisResult,
        security: {
          supplyChain: supplyChainAnalysis,
          sensitivePaths: sensitivePathAnalysis,
          vulnerabilities: vulnerabilityAnalysis,
          performance: performanceAnalysis,
        },
        overallRiskScore: calculateOverallRiskScore({
          supplyChainAnalysis,
          sensitivePathAnalysis,
          vulnerabilityAnalysis,
          performanceAnalysis,
          codeQualityScore: analysisResult.review.overall_score || 0
        })
      };
      
      console.log(`📊 Analysis Complete:`);
      console.log(`   Code Quality Score: ${analysisResult.review.overall_score || 0}/100`);
      console.log(`   Security Vulnerabilities: ${vulnerabilityAnalysis.vulnerabilityCount}`);
      console.log(`   Supply Chain Risks: ${supplyChainAnalysis.totalRisks}`);
      console.log(`   Sensitive Path Changes: ${sensitivePathAnalysis.sensitiveFiles.length}`);
      console.log(`   Performance Risks: ${performanceAnalysis.issues.length}`);
      console.log(`   Overall Risk Score: ${comprehensiveAnalysis.overallRiskScore}/100`);
      
      // 4. Auto-Fix Phase (if issues found and risk is manageable)
      let autoFixResults = null;
      const criticalIssues = getCriticalIssues(comprehensiveAnalysis);
      
      if (criticalIssues.length > 0 && comprehensiveAnalysis.overallRiskScore < 80) {
        console.log(`🔧 Phase 3: Auto-Fix Generation`);
        console.log(`   Found ${criticalIssues.length} critical issues that can be auto-fixed`);
        
        try {
          // Generate fixes for critical security and quality issues
          autoFixResults = await generateAutoFixes(criticalIssues, prFiles, repoFullName, pr_number, pull_request.head.ref, installation_id);
          
          if (autoFixResults && autoFixResults.success) {
            console.log(`✅ Auto-fix PR created: ${autoFixResults.url}`);
          }
        } catch (fixError) {
          console.error(`❌ Auto-fix generation failed:`, fixError.message);
          // Continue with review posting even if auto-fix fails
        }
      } else if (comprehensiveAnalysis.overallRiskScore >= 80) {
        console.log(`⚠️ Risk score too high (${comprehensiveAnalysis.overallRiskScore}) - skipping auto-fix`);
      }
      
      // 5. Post comprehensive review comment
      const comprehensiveComment = formatComprehensiveReviewComment(
        comprehensiveAnalysis,
        autoFixResults,
        analysisResult.prDetails
      );
      
      await postPullRequestComment(repo_owner, repo_name, pr_number, comprehensiveComment);
      console.log(`✅ Comprehensive review posted to PR #${pr_number}`);
      
      // 6. Save enhanced review to database
      if (dbRepo) {
        try {
          await saveReview({
            user_id: dbRepo.user_id,
            repo_name: repoFullName,
            pr_number,
            pr_title,
            status: 'completed',
            issues_count: (analysisResult.issuesCount || 0) + vulnerabilityAnalysis.vulnerabilityCount,
            analysis: {
              ...analysisResult.review,
              security: comprehensiveAnalysis.security,
              riskScore: comprehensiveAnalysis.overallRiskScore,
              autoFix: autoFixResults
            },
          });
          console.log(`💾 Enhanced review saved to database`);
        } catch (dbError) {
          console.error(`❌ Error saving to database:`, dbError.message);
        }
      }
      
      console.log(`✅ Comprehensive analysis and review complete`);
      return res.status(200).json({
        success: true,
        message: 'Comprehensive analysis completed',
        analysis: comprehensiveAnalysis,
        autoFix: autoFixResults
      });
      
    } catch (error) {
      console.error(`❌ Comprehensive analysis failed:`, error.message);
      
      // Log failure to recent activity
      try {
        await saveReview({
          user_id,
          repo_name: repoFullName,
          pr_number,
          pr_title,
          status: 'failed',
          issues_count: 0,
        });
        console.log('📝 Logged failed review (comprehensive analysis failed)');
      } catch (e) {
        console.error('❌ Failed logging failed review:', e.message);
      }
      
      // Post error message to PR
      let errorComment = `## 🤖 ViCode Comprehensive Review\n\n`;
      errorComment += `⚠️ **Unable to complete comprehensive analysis**\n\n`;
      errorComment += `${error.message}\n\n`;
      errorComment += `**Note:** Our enhanced security analysis is temporarily unavailable. Basic code review may still be available.\n\n`;
      errorComment += `---\n*Powered by ViCode*`;
      
      try {
        await postPullRequestComment(repo_owner, repo_name, pr_number, errorComment);
        console.log(`📝 Error comment posted to PR`);
      } catch (commentError) {
        console.error(`❌ Failed to post error comment:`, commentError.message);
      }
      
      return res.status(200).json({
        success: false,
        message: 'Comprehensive analysis failed but error posted to PR',
        error: error.message
      });
    }

    // Calculate score and issues
    const score = analysisResult.review.overall_score || 0;
    const issuesCount = analysisResult.issuesCount || 0;

    console.log(`🤖 Score: ${score}/100 - Issues found: ${issuesCount}`);
    console.log(`   Files reviewed: ${analysisResult.filesReviewed}/${analysisResult.totalFiles}`);
    console.log(`   Lines reviewed: ${analysisResult.linesReviewed}`);
    if (analysisResult.cached) {
      console.log(`   ⚡ Cache hit - FREE review!`);
    }

    // Format and post review comment
    try {
      const comment = formatReviewComment(analysisResult.review, analysisResult.prDetails);
      await postPullRequestComment(repo_owner, repo_name, pr_number, comment);
      console.log(`✅ Review posted to PR #${pr_number}`);
    } catch (commentError) {
      console.error(`❌ Error posting review comment:`, commentError.message);

      // Try posting a generic comment
      try {
        const fallbackComment = `## 🤖 ViCode AI Review\n\n` +
          `⚠️ **Analysis completed but failed to format results**\n\n` +
          `Score: ${score}/100\n\n` +
          `Issues found: ${issuesCount}\n\n` +
          `Please contact support if this persists.\n\n` +
          `---\n*Powered by ViCode AI*`;

        await postPullRequestComment(repo_owner, repo_name, pr_number, fallbackComment);
        console.log(`📝 Fallback comment posted`);
      } catch (fallbackError) {
        console.error(`❌ Failed to post fallback comment:`, fallbackError.message);
        // Continue to save to database even if comment fails
      }
    }

    // Save to database if repository is connected
    if (dbRepo) {
      try {
        await saveReview({
          user_id: dbRepo.user_id,
          repo_name: repoFullName,
          pr_number,
          pr_title,
          status: 'completed',
          issues_count: issuesCount,
          analysis: analysisResult.review,
        });
        console.log(`💾 Review saved to database`);
      } catch (dbError) {
        console.error(`❌ Error saving to database:`, dbError.message);
        // Don't fail the webhook if database save fails
        // The review was still posted to GitHub
      }
    }

    console.log(`✅ Review posted and saved`);

    return res.status(200).json({
      success: true,
      message: 'Review posted',
      pr_number,
      repository: repoFullName,
      score,
      issues_found: issuesCount,
      files_reviewed: analysisResult.filesReviewed,
      cached: analysisResult.cached || false,
    });
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);

    // Helper function to format error message
    const formatErrorMessage = (error) => {
      return `## 🤖 ViCode AI Review\n\n` +
        `❌ **Analysis failed - please try again**\n\n` +
        `An unexpected error occurred during analysis. Our team has been notified.\n\n` +
        `If this persists, please contact support.\n\n` +
        `---\n*Powered by ViCode AI*`;
    };

    // Helper function to post error comment
    const postErrorComment = async (owner, repo, pr_number, errorComment) => {
      try {
        await postPullRequestComment(owner, repo, pr_number, errorComment);
        console.log(`📝 Generic error comment posted`);
      } catch (commentError) {
        console.error(`❌ Failed to post generic error comment:`, commentError.message);
      }
    };

    // Try to post a generic error comment if we have PR info
    if (req.body?.pull_request && req.body?.repository) {
      try {
        const owner = req.body.repository.owner.login;
        const repo = req.body.repository.name;
        const pr_number = req.body.pull_request.number;

        const errorComment = `## 🤖 ViCode AI Review\n\n` +
          `❌ **Analysis failed - please try again**\n\n` +
          `An unexpected error occurred during analysis. Our team has been notified.\n\n` +
          `If this persists, please contact support.\n\n` +
          `---\n*Powered by ViCode AI*`;

        await postPullRequestComment(owner, repo, pr_number, errorComment);
        console.log(`📝 Generic error comment posted`);
      } catch (commentError) {
        console.error(`❌ Failed to post generic error comment:`, commentError.message);
      }
    }

    // Always return 200 to GitHub to acknowledge receipt
    // Returning 500 would cause GitHub to retry the webhook
    return res.status(200).json({
      success: false,
      message: 'Webhook received but processing failed',
      error: error.message,
    });
  }
});

/**
 * Helper Functions for Comprehensive Analysis
 */

/**
 * Calculate overall risk score from all analysis results
 */
function calculateOverallRiskScore({
  supplyChainAnalysis,
  sensitivePathAnalysis,
  vulnerabilityAnalysis,
  performanceAnalysis,
  codeQualityScore
}) {
  let riskScore = 0;
  
  // Code quality contributes 30% (inverted - lower quality = higher risk)
  riskScore += (100 - codeQualityScore) * 0.3;
  
  // Security vulnerabilities contribute 40%
  const criticalVulns = vulnerabilityAnalysis.vulnerabilities?.filter(v => v.severity === 'high') || [];
  const mediumVulns = vulnerabilityAnalysis.vulnerabilities?.filter(v => v.severity === 'medium') || [];
  riskScore += (criticalVulns.length * 15 + mediumVulns.length * 5) * 0.4;
  
  // Supply chain risks contribute 15%
  const highSupplyRisks = supplyChainAnalysis.risks?.filter(r => r.riskLevel === 'high') || [];
  const mediumSupplyRisks = supplyChainAnalysis.risks?.filter(r => r.riskLevel === 'medium') || [];
  riskScore += (highSupplyRisks.length * 10 + mediumSupplyRisks.length * 5) * 0.15;
  
  // Sensitive path changes contribute 10%
  riskScore += sensitivePathAnalysis.riskScore * 0.1;
  
  // Performance risks contribute 5%
  const highPerfRisks = performanceAnalysis.issues?.filter(i => i.impact === 'high') || [];
  riskScore += highPerfRisks.length * 5 * 0.05;
  
  return Math.min(Math.round(riskScore), 100);
}

/**
 * Extract critical issues that can be auto-fixed
 */
function getCriticalIssues(comprehensiveAnalysis) {
  const criticalIssues = [];
  
  // Add high-severity security vulnerabilities
  const highSecurityIssues = comprehensiveAnalysis.security.vulnerabilities.vulnerabilities
    ?.filter(v => v.severity === 'high' && isAutoFixable(v.type)) || [];
  
  criticalIssues.push(...highSecurityIssues.map(issue => ({
    type: 'security',
    severity: 'high',
    category: issue.type,
    description: issue.description,
    file: issue.file,
    line: issue.line,
    recommendation: issue.recommendation,
    autoFixable: true
  })));
  
  // Add code quality issues from traditional analysis
  const codeQualityIssues = comprehensiveAnalysis.codeQuality.review.issues
    ?.filter(issue => issue.severity === 'high' && isAutoFixable(issue.type)) || [];
  
  criticalIssues.push(...codeQualityIssues.map(issue => ({
    type: 'quality',
    severity: 'high',
    category: issue.type,
    description: issue.description,
    file: issue.file,
    line: issue.line,
    recommendation: issue.fix || issue.description,
    autoFixable: true
  })));
  
  return criticalIssues;
}

/**
 * Check if an issue type can be auto-fixed
 */
function isAutoFixable(issueType) {
  const autoFixableTypes = [
    'sql_injection',
    'xss',
    'missing_input_validation',
    'insecure_crypto',
    'hardcoded_secret',
    'unused_import',
    'deprecated_function',
    'syntax_error',
    'code_style',
    'security_header'
  ];
  
  return autoFixableTypes.includes(issueType);
}

/**
 * Reconstruct file content from PR diff patch
 */
function reconstructFileFromDiff(patch) {
  if (!patch) return null;
  
  try {
    const lines = patch.split('\n');
    const addedLines = [];
    
    for (const line of lines) {
      if (line.startsWith('+') && !line.startsWith('+++')) {
        // This is an added line (remove the + prefix)
        addedLines.push(line.substring(1));
      }
    }
    
    // If we have added lines, use them as file content
    if (addedLines.length > 0) {
      return addedLines.join('\n');
    }
    
    // Fallback: return the patch itself for analysis
    return patch;
  } catch (error) {
    console.warn('⚠️ Error reconstructing file from diff:', error.message);
    return patch; // Return original patch as fallback
  }
}

// Fetch file content by blob SHA (fallback)
async function getFileContentViaBlob(repoFullName, fileSha, accessToken) {
  const [owner, repo] = repoFullName.split('/');
  const { Octokit } = await import('@octokit/rest');
  const octokit = new Octokit({ auth: accessToken });
  const { data } = await octokit.rest.git.getBlob({ owner, repo, file_sha: fileSha });
  if (!data || !data.content) throw new Error('Blob content not available');
  // Blob content is base64 encoded
  return Buffer.from(data.content, 'base64').toString('utf8');
}

// Fetch raw content via raw_url endpoint (fallback)
async function fetchRawFile(rawUrl, accessToken) {
  const resp = await fetch(rawUrl, {
    headers: {
      'Authorization': `token ${accessToken}`,
      'User-Agent': 'ViCode'
    }
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status} ${resp.statusText}`);
  return await resp.text();
}
/**
 * Generate auto-fixes for critical issues
 */
async function generateAutoFixes(criticalIssues, prFiles, repoFullName, prNumber, baseBranch, installationId) {
  try {
    console.log(`🔧 Generating auto-fixes for ${criticalIssues.length} issues`);
    console.log('AutoFix pipeline v2 loaded: installation-token + blob + raw_url + diff fallback');
    
    // Group issues by file for efficient patching
    const issuesByFile = {};
    for (const issue of criticalIssues) {
      if (!issuesByFile[issue.file]) {
        issuesByFile[issue.file] = [];
      }
      issuesByFile[issue.file].push(issue);
    }
    
    const allPatches = [];

    // Obtain installation access token once for all file fetches
    let installationAccessToken = null;
    try {
      installationAccessToken = await getInstallationAccessToken(installationId);
      console.log('🔑 Obtained installation access token for auto-fix file fetch');
    } catch (tokErr) {
      console.warn('⚠️ Failed to acquire installation token, will rely on PR diff reconstruction:', tokErr.message);
    }
    
    // Generate patches for each file
    for (const [filePath, fileIssues] of Object.entries(issuesByFile)) {
      const fileData = prFiles.find(f => f.filename === filePath);
      if (!fileData) {
        console.warn(`⚠️ Could not find file data for ${filePath}`);
        continue;
      }
      
      // Try to get file content from multiple sources
      let fileContent = null;
      
      // First, try to get from GitHub API (for existing files)
      try {
        if (installationAccessToken) {
          fileContent = await getFileContent(repoFullName, filePath, baseBranch, installationAccessToken);
        } else {
          fileContent = null;
        }
        if (fileContent) {
          console.log(`✅ Fetched ${filePath} content from GitHub API`);
        }
      } catch (error) {
        console.warn(`⚠️ Could not fetch ${filePath} from API (will attempt diff reconstruction) :: ${error.message}`);
      }

      // Second, try blob API by file SHA from PR files
      if (!fileContent && installationAccessToken && fileData.sha) {
        try {
          fileContent = await getFileContentViaBlob(repoFullName, fileData.sha, installationAccessToken);
          if (fileContent) {
            console.log(`✅ Fetched ${filePath} content via blob SHA`);
          }
        } catch (blobErr) {
          console.warn(`⚠️ Blob fetch failed for ${filePath}: ${blobErr.message}`);
        }
      }

      // Third, try raw_url if provided by PR files API
      if (!fileContent && installationAccessToken && fileData.raw_url) {
        try {
          fileContent = await fetchRawFile(fileData.raw_url, installationAccessToken);
          if (fileContent) {
            console.log(`✅ Fetched ${filePath} content via raw_url`);
          }
        } catch (rawErr) {
          console.warn(`⚠️ Raw URL fetch failed for ${filePath}: ${rawErr.message}`);
        }
      }

      // Fallback: try to reconstruct from PR diff data if we didn't get content
      if (!fileContent && fileData.patch) {
        fileContent = reconstructFileFromDiff(fileData.patch);
        console.log(`✅ Reconstructed ${filePath} content from PR diff`);
      }
      
      // Skip if we still don't have content
      if (!fileContent) {
        console.warn(`⚠️ No file content available for ${filePath}, skipping auto-fix`);
        continue;
      }
      
      if (fileContent.length > 20000) {
        // Handle large files with chunking
        const patches = await autoFixService.handleLargeFileFixing(fileContent, fileIssues, filePath);
        allPatches.push(patches);
      } else {
        // Handle normal sized files
        for (const issue of fileIssues) {
          try {
            const patch = await autoFixService.generateDiffPatch(issue, fileContent, filePath);
            if (patch) {
              allPatches.push(patch);
            }
          } catch (patchError) {
            console.warn(`⚠️ Failed to generate patch for ${issue.type} in ${filePath}:`, patchError.message);
            // Continue with other issues even if one fails
          }
        }
      }
    }
    
    if (allPatches.length === 0) {
      return { success: false, message: 'No patches generated' };
    }
    
    // Combine all patches
    const combinedPatch = allPatches.join('\n\n');
    
    // Apply patches and create PR
    const result = await autoFixService.applyPatchAndCreatePR(
      repoFullName,
      combinedPatch,
      prNumber,
      baseBranch
    );
    
    return result;
    
  } catch (error) {
    console.error('Error generating auto-fixes:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get file content from repository
 */
async function getFileContent(repoFullName, filePath, branch, accessToken) {
  try {
    const [owner, repo] = repoFullName.split('/');
    const { Octokit } = await import('@octokit/rest');
    const octokit = new Octokit({ auth: accessToken });
    
    const { data } = await octokit.rest.repos.getContent({
      owner,
      repo,
      path: filePath,
      ref: branch,
    });
    
    // data can be an array (for directories) or object; ensure it's a file
    if (!('content' in data)) {
      throw new Error('Path is not a file or has no content field');
    }

    return Buffer.from(data.content, 'base64').toString('utf8');
  } catch (error) {
    console.warn(`⚠️ Error fetching file content for ${filePath}: ${error.message}`);
    return null;
  }
}

/**
 * Format comprehensive review comment
 */
function formatComprehensiveReviewComment(comprehensiveAnalysis, autoFixResults, prDetails) {
  let comment = `## 🤖 ViCode Comprehensive Review\n\n`;
  
  // Overall risk score
  const riskScore = comprehensiveAnalysis.overallRiskScore;
  const riskLevel = riskScore >= 80 ? '🔴 Critical' : riskScore >= 60 ? '🟠 High' : riskScore >= 40 ? '🟡 Medium' : '🟢 Low';
  
  comment += `**Overall Risk Score:** ${riskLevel} (${riskScore}/100)\n\n`;
  
  // Code Quality Summary
  const codeScore = comprehensiveAnalysis.codeQuality.review.overall_score || 0;
  comment += `### 📊 Code Quality: ${codeScore}/100\n`;
  const qualityIssues = comprehensiveAnalysis.codeQuality.issuesCount || 0;
  if (qualityIssues > 0) {
    comment += `- Found **${qualityIssues}** code quality issues\n`;
  }
  comment += `\n`;
  
  // Security Analysis Summary
  comment += `### 🛡️ Security Analysis\n`;
  
  const vulnCount = comprehensiveAnalysis.security.vulnerabilities.vulnerabilityCount;
  const criticalVulns = comprehensiveAnalysis.security.vulnerabilities.highSeverityCount;
  
  if (vulnCount > 0) {
    comment += `- **${vulnCount}** security vulnerabilities detected\n`;
    if (criticalVulns > 0) {
      comment += `  - **${criticalVulns}** high severity\n`;
    }
  } else {
    comment += `- ✅ No security vulnerabilities detected\n`;
  }
  
  // Supply Chain Analysis
  const supplyChainRisks = comprehensiveAnalysis.security.supplyChain.totalRisks;
  if (supplyChainRisks > 0) {
    comment += `- **${supplyChainRisks}** supply chain risks found\n`;
  }
  
  // Sensitive Path Changes
  const sensitiveChanges = comprehensiveAnalysis.security.sensitivePaths.sensitiveFiles.length;
  if (sensitiveChanges > 0) {
    comment += `- ⚠️ **${sensitiveChanges}** sensitive files modified\n`;
  }
  
  // Performance Risks
  const perfRisks = comprehensiveAnalysis.security.performance.issues.length;
  if (perfRisks > 0) {
    comment += `- ⚡ **${perfRisks}** potential performance regressions\n`;
  }
  
  comment += `\n`;
  
  // Auto-Fix Results
  if (autoFixResults && autoFixResults.success) {
    comment += `### 🔧 Auto-Fix Available\n\n`;
    comment += `I've created an automated fix for the critical issues found:\n\n`;
    comment += `**Fix PR:** [#${autoFixResults.fixPR.number}](${autoFixResults.url})\n\n`;
    comment += `The fix addresses:\n`;
    comment += `- Security vulnerabilities\n`;
    comment += `- Code quality issues\n`;
    comment += `- Best practice violations\n\n`;
    comment += `Review and merge the fix PR to resolve these issues automatically.\n\n`;
  } else if (riskScore >= 80) {
    comment += `### ⚠️ Manual Review Required\n\n`;
    comment += `The risk score is too high for automated fixes. Please review the issues manually.\n\n`;
  }
  
  // Detailed Issues (if any)
  if (vulnCount > 0 || qualityIssues > 0) {
    comment += `<details>\n<summary>📋 Detailed Issues</summary>\n\n`;
    
    // Security vulnerabilities
    if (vulnCount > 0) {
      comment += `#### Security Vulnerabilities\n`;
      for (const vuln of comprehensiveAnalysis.security.vulnerabilities.vulnerabilities.slice(0, 5)) {
        comment += `- **${vuln.type}** in \`${vuln.file}\`\n`;
        comment += `  - ${vuln.description}\n`;
        comment += `  - Recommendation: ${vuln.recommendation}\n\n`;
      }
    }
    
    // Code quality issues
    if (qualityIssues > 0 && comprehensiveAnalysis.codeQuality.review.issues) {
      comment += `#### Code Quality Issues\n`;
      for (const issue of comprehensiveAnalysis.codeQuality.review.issues.slice(0, 5)) {
        comment += `- **${issue.type}** in \`${issue.file}\`\n`;
        comment += `  - ${issue.description}\n\n`;
      }
    }
    
    comment += `</details>\n\n`;
  }
  
  // Footer
  comment += `---\n`;
  comment += `*Powered by ViCode - Advanced Security & Quality Analysis*\n`;
  comment += `*[Learn more](https://vicode.app) | [Upgrade for more features](https://vicode.app/pricing)*`;
  
  return comment;
}

export default router;
