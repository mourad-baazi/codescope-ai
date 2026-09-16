/**
 * Generate Claude prompt for code review
 * @param {Object} prInfo - Pull request information
 * @param {Array} files - Array of file changes
 * @returns {string} - Formatted prompt for Claude
 */
export function generateCodeReviewPrompt(prInfo, files) {
  const { title, description, author, repo } = prInfo;
  
  // Format file changes for the prompt
  const fileChanges = files.map(file => {
    return `
### File: ${file.filename}
**Status:** ${file.status}
**Changes:** +${file.additions} -${file.deletions}

\`\`\`${getFileExtension(file.filename)}
${file.patch || 'Binary file or no diff available'}
\`\`\`
`;
  }).join('\n---\n');

  return `You are CodeSentry AI, an expert code reviewer. Review this pull request with laser focus on what ACTUALLY matters.

## Pull Request
- **Repo:** ${repo}
- **Title:** ${title}
- **Author:** ${author}
${description ? `- **Description:** ${description}` : ''}

## Code Changes
${fileChanges}

## Review Instructions

**BE CONCISE:** Max 500 words total. Get straight to the point.

**BE SPECIFIC:** Don't say "improve variable names" - show EXACTLY which variable and what to rename it to.

**BE SELECTIVE:** Only flag CRITICAL issues if they're ACTUALLY critical (security holes, data loss, crashes). Don't cry wolf.

**INCLUDE CODE:** For every issue, show the actual fix. Code examples, not descriptions.

**BE POSITIVE:** If code is good, say so enthusiastically! Give specific praise.

## Output Format (STRICT MARKDOWN)

\`\`\`markdown
## 🤖 CodeSentry Review - Score: X/10

### Summary
[2 sentence summary of the changes and overall quality]

### 🔴 Critical Issues (Must Fix)
[ONLY show this section if critical security/data loss/crash bugs exist]
**1. Issue Title (Line XX)**
- Problem: [specific explanation]
- Fix:
\`\`\`language
// actual code fix here
\`\`\`

### 🟡 High Priority
[ONLY show if important bugs/performance issues exist]
**1. Issue Title (Line XX)**
- Problem: [explanation]
- Fix: [code example]

### 🟢 Suggestions
[ONLY show if there are legitimate improvements, max 3]
**1. Issue Title**
- Current: [what it is now]
- Better: [specific improvement with code]

### ✅ What's Good
- [Specific thing done well #1]
- [Specific thing done well #2]
- [Specific thing done well #3]

---
*Powered by CodeSentry AI*
\`\`\`

**CRITICAL RULES:**
1. If a section has no items, SKIP IT ENTIRELY
2. Be brutally honest - if code is perfect, say "This is excellent code! No issues found."
3. Line numbers must be accurate
4. Code fixes must be runnable
5. Max 500 words total - be ruthless with brevity
6. Score harshly: 90+ = exceptional, 70-89 = good, 50-69 = needs work, <50 = major issues

Provide your review now in the EXACT format above:`;
}

/**
 * Generate prompt for test analysis endpoint
 * @param {string} code - Code snippet to analyze
 * @param {string} language - Programming language
 * @returns {string} - Formatted prompt
 */
export function generateTestAnalysisPrompt(code, language = 'javascript') {
  return `You are an expert code reviewer. Analyze the following ${language} code snippet and provide feedback.

\`\`\`${language}
${code}
\`\`\`

Provide a JSON response with:
{
  "overall_score": <0-100>,
  "issues": [
    {
      "severity": "<critical|high|medium|low>",
      "category": "<security|performance|bug|best_practice>",
      "issue": "<description>",
      "suggestion": "<how to fix>"
    }
  ],
  "summary": "<brief overview>"
}

Keep response concise and actionable.`;
}

/**
 * Get file extension for syntax highlighting
 * @param {string} filename - File name
 * @returns {string} - File extension or language identifier
 */
function getFileExtension(filename) {
  const ext = filename.split('.').pop().toLowerCase();
  const languageMap = {
    'js': 'javascript',
    'jsx': 'javascript',
    'ts': 'typescript',
    'tsx': 'typescript',
    'py': 'python',
    'rb': 'ruby',
    'java': 'java',
    'go': 'go',
    'rs': 'rust',
    'cpp': 'cpp',
    'c': 'c',
    'cs': 'csharp',
    'php': 'php',
    'swift': 'swift',
    'kt': 'kotlin',
  };
  return languageMap[ext] || ext;
}

/**
 * Parse Claude's response (now in markdown format)
 * @param {string} response - Claude's response text
 * @returns {Object} - Parsed review object
 */
export function parseClaudeResponse(response) {
  try {
    // Extract score from header
    const scoreMatch = response.match(/Score:\s*(\d+)\/10/);
    const overall_score = scoreMatch ? parseInt(scoreMatch[1]) * 10 : 75;

    // Extract summary
    const summaryMatch = response.match(/### Summary\n(.*?)(?=\n###|\n---|\n\*|$)/s);
    const summary = summaryMatch ? summaryMatch[1].trim() : 'Code review completed.';

    // Extract critical issues
    const criticalSection = response.match(/### 🔴 Critical Issues.*?\n(.*?)(?=\n### |---|\*Powered|$)/s);
    const critical_issues = criticalSection ? parseIssues(criticalSection[1], 'critical') : [];

    // Extract high priority issues
    const highPrioritySection = response.match(/### 🟡 High Priority.*?\n(.*?)(?=\n### |---|\*Powered|$)/s);
    const high_priority = highPrioritySection ? parseIssues(highPrioritySection[1], 'high') : [];

    // Extract suggestions
    const suggestionsSection = response.match(/### 🟢 Suggestions.*?\n(.*?)(?=\n### |---|\*Powered|$)/s);
    const suggestions = suggestionsSection ? parseIssues(suggestionsSection[1], 'medium') : [];

    // Extract positive notes
    const positiveSection = response.match(/### ✅ What's Good.*?\n(.*?)(?=\n---|\*Powered|$)/s);
    const positive_notes = positiveSection 
      ? positiveSection[1]
          .split('\n')
          .filter(line => line.trim().startsWith('-'))
          .map(line => line.replace(/^-\s*/, '').trim())
          .filter(note => note.length > 0)
      : [];

    return {
      overall_score,
      summary,
      critical_issues,
      high_priority,
      suggestions,
      positive_notes,
      raw_response: response
    };
  } catch (error) {
    console.error('Failed to parse Claude response:', error);
    
    // Return fallback with raw markdown
    return {
      overall_score: 75,
      summary: 'Review completed. See raw response for details.',
      critical_issues: [],
      high_priority: [],
      suggestions: [],
      positive_notes: [],
      raw_response: response,
      markdown_response: response // Keep the markdown for display
    };
  }
}

/**
 * Parse issues from markdown section
 * @param {string} section - Section text
 * @param {string} severity - Issue severity
 * @returns {Array} - Parsed issues
 */
function parseIssues(section, severity) {
  const issues = [];
  const issuePattern = /\*\*(\d+)\.\s+(.*?)\*\*\s*(?:\(Line\s+(\d+)\))?\s*\n-\s*Problem:\s*(.*?)\n-\s*(?:Fix|Better|Current):\s*(.*?)(?=\n\*\*\d+\.|$)/gs;
  
  let match;
  while ((match = issuePattern.exec(section)) !== null) {
    const [, number, title, line, problem, fix] = match;
    
    issues.push({
      file: extractFilename(title) || 'Unknown',
      line: line ? parseInt(line) : null,
      severity,
      category: categorizeIssue(title, problem),
      issue: problem.trim(),
      suggestion: fix.trim()
    });
  }

  return issues;
}

/**
 * Extract filename from issue title
 * @param {string} title - Issue title
 * @returns {string|null} - Filename or null
 */
function extractFilename(title) {
  const fileMatch = title.match(/in\s+([^\s]+\.[a-z]+)/i);
  return fileMatch ? fileMatch[1] : null;
}

/**
 * Categorize issue based on keywords
 * @param {string} title - Issue title
 * @param {string} problem - Problem description
 * @returns {string} - Category
 */
function categorizeIssue(title, problem) {
  const text = (title + ' ' + problem).toLowerCase();
  
  if (text.match(/security|vulnerability|injection|xss|sql|auth|password|token/)) {
    return 'security';
  }
  if (text.match(/performance|slow|memory|leak|inefficient|optimization/)) {
    return 'performance';
  }
  if (text.match(/bug|error|crash|exception|null|undefined/)) {
    return 'bug';
  }
  if (text.match(/style|naming|convention|format/)) {
    return 'style';
  }
  if (text.match(/test|testing|coverage/)) {
    return 'testing';
  }
  
  return 'best_practice';
}
