import { execSync, exec } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { Octokit } from '@octokit/rest';
import { generateRawClaudeText } from './analyzer.js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-key';
const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Auto-fix service that generates unified diff patches and applies them
 */
export class AutoFixService {
  constructor() {
    this.octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN || process.env.GITHUB_ACCESS_TOKEN,
    });
    console.log('AutoFixService v2 loaded: null-safe extractRelevantLines');
  }

  /**
   * Generate unified diff patch for code fixes
   * @param {Object} issue - The code issue to fix
   * @param {string} fileContent - Current file content
   * @param {string} filePath - Path to the file
   * @returns {Promise<string>} Unified diff patch
   */
  async generateDiffPatch(issue, fileContent, filePath) {
    try {
      console.log(`🔧 Generating fix for issue: ${issue.type} in ${filePath}`);

      // Create AI prompt for generating the fix
      const prompt = `You are an expert code reviewer. Generate a unified diff patch to fix this issue:

Issue Type: ${issue.type}
Severity: ${issue.severity}
Description: ${issue.description}
Line: ${issue.line}
Context: ${issue.context}

File: ${filePath}
Current code around the issue:
\`\`\`
${this.extractRelevantLines(fileContent, issue.line, 10)}
\`\`\`

Generate ONLY a unified diff patch in this exact format:
--- a/${filePath}
+++ b/${filePath}
@@ -startLine,numLines +startLine,numLines @@
 context line
-line to remove
+line to add
 context line

Rules:
1. Only include the minimal changes needed to fix the issue
2. Preserve indentation and formatting
3. Include 3 lines of context before/after changes
4. Focus on the specific security/quality issue identified
5. Do not make unnecessary changes`;

      // Call AI to generate the fix (raw text)
      const raw = await generateRawClaudeText(prompt, 1200);
      
      // Extract diff from AI response
      const diffMatch = raw.match(/---[\s\S]*?(?=\n\n|$)/);
      if (!diffMatch) {
        throw new Error('Failed to generate valid diff patch');
      }

      const diffPatch = diffMatch[0];
      console.log('Generated diff patch:', diffPatch);
      
      return diffPatch;
    } catch (error) {
      console.error('Error generating diff patch:', error);
      throw error;
    }
  }

  /**
   * Extract relevant lines around the issue for context
   */
  extractRelevantLines(fileContent, lineNumber, contextLines = 5) {
    // Handle null/undefined/non-string file content defensively
    if (typeof fileContent !== 'string' || fileContent.length === 0) {
      console.warn('⚠️ File content is null/undefined, using placeholder context');
      return `File content unavailable for line ${lineNumber}`;
    }
    
    const lines = fileContent.split('\n');
    const start = Math.max(0, lineNumber - contextLines - 1);
    const end = Math.min(lines.length, lineNumber + contextLines);
    
    return lines.slice(start, end)
      .map((line, index) => {
        const actualLineNum = start + index + 1;
        const marker = actualLineNum === lineNumber ? '>' : ' ';
        return `${marker} ${actualLineNum}: ${line}`;
      })
      .join('\n');
  }

  /**
   * Apply unified diff patch to repository
   * @param {string} repoFullName - Repository full name (owner/repo)
   * @param {string} diffPatch - Unified diff patch
   * @param {number} prNumber - PR number
   * @param {string} baseBranch - Base branch name
   * @returns {Promise<Object>} Result with PR info
   */
  async applyPatchAndCreatePR(repoFullName, diffPatch, prNumber, baseBranch = 'main') {
    try {
      const [owner, repo] = repoFullName.split('/');
      const fixBranchName = `fix/vicode-ai-pr-${prNumber}`;
      
      console.log(`🔧 Applying patch to ${repoFullName}, creating branch ${fixBranchName}`);

      // Get the base branch SHA
      const { data: baseBranchData } = await this.octokit.rest.git.getRef({
        owner,
        repo,
        ref: `heads/${baseBranch}`,
      });

      // Create new branch for the fix
      await this.octokit.rest.git.createRef({
        owner,
        repo,
        ref: `refs/heads/${fixBranchName}`,
        sha: baseBranchData.object.sha,
      });

      // Parse the diff patch to extract file changes
      const changes = this.parseDiffPatch(diffPatch);
      
      // Apply changes to each file
      for (const change of changes) {
        await this.applyFileChange(owner, repo, fixBranchName, change);
      }

      // Create PR with the fixes
      const { data: pr } = await this.octokit.rest.pulls.create({
        owner,
        repo,
        title: `ViCode Auto-Fix: Security and Quality Improvements`,
        head: fixBranchName,
        base: baseBranch,
        body: `🤖 **ViCode Auto-Fix**

This PR contains automated fixes for security and code quality issues detected in PR #${prNumber}.

## Changes Applied
${this.formatDiffForPR(diffPatch)}

## Security Improvements
- Fixed potential security vulnerabilities
- Improved code quality and maintainability
- Applied best practices

Generated by ViCode - [Learn more](https://vicode.app)`,
      });

      // Link to original PR in comments
      await this.octokit.rest.issues.createComment({
        owner,
        repo,
        issue_number: prNumber,
        body: `🤖 **ViCode Auto-Fix Available**

I've generated an automated fix for the security and quality issues found in this PR.

**Fix PR:** #${pr.number}

The fix includes:
${this.formatDiffForComment(diffPatch)}

Review and merge the fix PR to resolve these issues automatically.`,
      });

      return {
        success: true,
        fixPR: pr,
        branch: fixBranchName,
        url: pr.html_url,
      };

    } catch (error) {
      console.error('Error applying patch and creating PR:', error);
      throw error;
    }
  }

  /**
   * Parse unified diff patch into structured changes
   */
  parseDiffPatch(diffPatch) {
    const changes = [];
    const lines = diffPatch.split('\n');
    let currentFile = null;
    let currentHunk = null;

    for (const line of lines) {
      if (line.startsWith('---')) {
        const filePath = line.replace('--- a/', '').trim();
        currentFile = { path: filePath, hunks: [] };
        changes.push(currentFile);
      } else if (line.startsWith('+++')) {
        // File path confirmation
        continue;
      } else if (line.startsWith('@@')) {
        // Parse hunk header: @@ -23,7 +23,7 @@
        const match = line.match(/@@ -(\d+),(\d+) \+(\d+),(\d+) @@/);
        if (match) {
          currentHunk = {
            oldStart: parseInt(match[1]),
            oldCount: parseInt(match[2]),
            newStart: parseInt(match[3]),
            newCount: parseInt(match[4]),
            changes: [],
          };
          currentFile.hunks.push(currentHunk);
        }
      } else if (currentHunk && (line.startsWith(' ') || line.startsWith('-') || line.startsWith('+'))) {
        currentHunk.changes.push({
          type: line[0] === '+' ? 'add' : line[0] === '-' ? 'remove' : 'context',
          content: line.substring(1),
        });
      }
    }

    return changes;
  }

  /**
   * Apply file change using GitHub API
   */
  async applyFileChange(owner, repo, branch, change) {
    try {
      // Get current file content
      const { data: fileData } = await this.octokit.rest.repos.getContent({
        owner,
        repo,
        path: change.path,
        ref: branch,
      });

      const currentContent = Buffer.from(fileData.content, 'base64').toString('utf8');
      const lines = currentContent.split('\n');

      // Apply hunks in reverse order to maintain line numbers
      for (const hunk of change.hunks.reverse()) {
        lines.splice(hunk.oldStart - 1, hunk.oldCount, ...this.generateNewLines(hunk));
      }

      const newContent = lines.join('\n');

      // Update file on GitHub
      await this.octokit.rest.repos.createOrUpdateFileContents({
        owner,
        repo,
        path: change.path,
        message: `ViCode auto-fix: ${change.path}`,
        content: Buffer.from(newContent).toString('base64'),
        sha: fileData.sha,
        branch,
      });

      console.log(`✅ Applied changes to ${change.path}`);
    } catch (error) {
      console.error(`Error applying changes to ${change.path}:`, error);
      throw error;
    }
  }

  /**
   * Generate new lines from hunk changes
   */
  generateNewLines(hunk) {
    const newLines = [];
    
    for (const change of hunk.changes) {
      if (change.type === 'context' || change.type === 'add') {
        newLines.push(change.content);
      }
      // Skip 'remove' lines
    }
    
    return newLines;
  }

  /**
   * Format diff for PR description
   */
  formatDiffForPR(diffPatch) {
    return '```diff\n' + diffPatch + '\n```';
  }

  /**
   * Format diff for comment (shortened version)
   */
  formatDiffForComment(diffPatch) {
    const lines = diffPatch.split('\n');
    const summary = lines
      .filter(line => line.startsWith('+') || line.startsWith('-'))
      .slice(0, 10) // Limit to first 10 changes
      .join('\n');
    
    return '```diff\n' + summary + '\n```';
  }

  /**
   * Handle large files by chunking (for files >20k lines)
   */
  async handleLargeFileFixing(fileContent, issues, filePath) {
    const lines = fileContent.split('\n');
    const CHUNK_SIZE = 4000; // ~4k lines per chunk
    
    if (lines.length <= CHUNK_SIZE) {
      // File is small enough, process normally
      return this.generateDiffPatch(issues[0], fileContent, filePath);
    }

    console.log(`📚 Large file detected (${lines.length} lines), chunking for processing`);
    
    const chunks = [];
    for (let i = 0; i < lines.length; i += CHUNK_SIZE) {
      chunks.push({
        startLine: i + 1,
        endLine: Math.min(i + CHUNK_SIZE, lines.length),
        content: lines.slice(i, i + CHUNK_SIZE).join('\n'),
        issues: issues.filter(issue => 
          issue.line >= (i + 1) && issue.line <= Math.min(i + CHUNK_SIZE, lines.length)
        ),
      });
    }

    // Process each chunk that has issues
    const patches = [];
    for (const chunk of chunks) {
      if (chunk.issues.length > 0) {
        for (const issue of chunk.issues) {
          const patch = await this.generateDiffPatch(issue, chunk.content, filePath);
          patches.push(patch);
        }
      }
    }

    // Combine patches
    return patches.join('\n');
  }
}

// Export singleton instance
export const autoFixService = new AutoFixService();
