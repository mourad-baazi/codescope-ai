import { execSync } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import { generateRawClaudeText } from './analyzer.js';

/**
 * Security analysis service for detecting risks and vulnerabilities
 */
export class SecurityAnalyzer {
  constructor() {
    // Define sensitive paths that require extra scrutiny
    this.sensitivePaths = [
      'src/auth/',
      'src/authentication/',
      'src/payments/',
      'src/payment/',
      'src/encryption/',
      'src/crypto/',
      'src/security/',
      'src/config/',
      'config/',
      'auth/',
      'payment/',
      'encryption/',
      'security/',
      '.env',
      'secrets/',
      'private/',
      'keys/',
      'certs/',
      'ssl/',
      'database/',
      'db/',
      'admin/',
      'middleware/auth',
      'middleware/security',
    ];

    // Known suspicious package patterns
    this.suspiciousPackagePatterns = [
      /^[a-z]{1,3}$/,  // Very short names
      /\d{4,}$/,       // Ending with many digits
      /^test-/,        // Test packages in production
      /^demo-/,        // Demo packages
      /^tmp-/,         // Temporary packages
    ];
  }

  /**
   * Parse AI response with multiple fallback strategies
   */
  parseAIResponse(responseText, context = 'AI analysis') {
    // Strategy 1: Try to find JSON in markdown code blocks
    let jsonMatch = responseText.match(/```json\s*\n([\s\S]*?)\n\s*```/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[1].trim());
      } catch (e) {
        console.warn(`Failed to parse JSON from markdown block in ${context}:`, e.message);
      }
    }

    // Strategy 2: Find JSON object in the response
    jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (e) {
        console.warn(`Failed to parse JSON object in ${context}:`, e.message);
      }
    }

    // Strategy 3: Try to fix common JSON issues
    let cleanedJson = responseText.trim();
    
    // Remove any text before the first {
    const firstBrace = cleanedJson.indexOf('{');
    if (firstBrace > 0) {
      cleanedJson = cleanedJson.substring(firstBrace);
    }
    
    // Remove any text after the last }
    const lastBrace = cleanedJson.lastIndexOf('}');
    if (lastBrace > 0) {
      cleanedJson = cleanedJson.substring(0, lastBrace + 1);
    }
    
    // Fix common issues: trailing commas, unescaped quotes
    cleanedJson = cleanedJson
      .replace(/,\s*([}\]])/g, '$1')  // Remove trailing commas
      .replace(/([{,]\s*)(\w+):/g, '$1"$2":')  // Quote unquoted keys
      .replace(/:\s*'([^']*)'/g, ': "$1"');  // Convert single quotes to double quotes
    
    try {
      return JSON.parse(cleanedJson);
    } catch (e) {
      console.warn(`Failed to parse cleaned JSON in ${context}:`, e.message);
    }

    // Strategy 4: Return fallback structure
    console.warn(`Unable to parse AI response for ${context}, using fallback`);
    if (context.includes('security')) {
      return { vulnerabilities: [] };
    } else if (context.includes('performance')) {
      return { issues: [], hasPerformanceRisks: false };
    }
    
    return null;
  }

  /**
   * Analyze supply-chain dependency risks
   * @param {Array} changedFiles - List of changed files in PR
   * @param {Object} prData - PR data with file contents
   * @returns {Promise<Object>} Risk analysis results
   */
  async analyzeSupplyChainRisk(changedFiles, prData) {
    console.log('🔍 Analyzing supply-chain dependency risks...');
    
    const risks = [];
    const dependencyFiles = changedFiles.filter(file => 
      file.filename === 'package.json' || 
      file.filename === 'requirements.txt' ||
      file.filename === 'Pipfile' ||
      file.filename === 'yarn.lock' ||
      file.filename === 'package-lock.json' ||
      file.filename === 'poetry.lock' ||
      file.filename === 'Cargo.toml' ||
      file.filename === 'go.mod'
    );

    for (const file of dependencyFiles) {
      try {
        const riskAnalysis = await this.analyzeDependencyFile(file);
        if (riskAnalysis.risks.length > 0) {
          risks.push({
            file: file.filename,
            ...riskAnalysis,
          });
        }
      } catch (error) {
        console.error(`Error analyzing ${file.filename}:`, error);
        risks.push({
          file: file.filename,
          error: error.message,
          riskLevel: 'medium',
        });
      }
    }

    return {
      hasDependencyChanges: dependencyFiles.length > 0,
      totalRisks: risks.length,
      highRiskCount: risks.filter(r => r.riskLevel === 'high').length,
      risks,
    };
  }

  /**
   * Analyze individual dependency file
   */
  async analyzeDependencyFile(file) {
    const risks = [];
    let newPackages = [];

    // Parse different file types
    if (file.filename === 'package.json') {
      newPackages = await this.parsePackageJsonChanges(file);
    } else if (file.filename === 'requirements.txt') {
      newPackages = await this.parseRequirementsChanges(file);
    }

    // Check each new package
    for (const pkg of newPackages) {
      try {
        const packageRisk = await this.analyzePackageRisk(pkg, file.filename);
        if (packageRisk.riskLevel !== 'low') {
          risks.push(packageRisk);
        }
      } catch (error) {
        console.error(`Error analyzing package ${pkg.name}:`, error);
      }
    }

    return {
      risks,
      riskLevel: this.calculateOverallRisk(risks),
      newPackageCount: newPackages.length,
    };
  }

  /**
   * Parse package.json changes to find new dependencies
   */
  async parsePackageJsonChanges(file) {
    const newPackages = [];
    
    // This is a simplified parser - in production you'd want more robust parsing
    const addedLines = file.patch?.split('\n').filter(line => line.startsWith('+')) || [];
    
    for (const line of addedLines) {
      const match = line.match(/^\+\s*"([^"]+)":\s*"([^"]+)"/);
      if (match) {
        const [, name, version] = match;
        newPackages.push({ name, version, type: 'npm' });
      }
    }

    return newPackages;
  }

  /**
   * Parse requirements.txt changes
   */
  async parseRequirementsChanges(file) {
    const newPackages = [];
    const addedLines = file.patch?.split('\n').filter(line => line.startsWith('+')) || [];
    
    for (const line of addedLines) {
      const match = line.match(/^\+\s*([a-zA-Z0-9_-]+)([>=<~!]+)?([0-9.]+)?/);
      if (match) {
        const [, name, operator, version] = match;
        newPackages.push({ name, version: version || 'latest', type: 'pypi' });
      }
    }

    return newPackages;
  }

  /**
   * Analyze individual package risk
   */
  async analyzePackageRisk(pkg, sourceFile) {
    const risk = {
      package: pkg.name,
      version: pkg.version,
      type: pkg.type,
      riskLevel: 'low',
      issues: [],
    };

    // Check for suspicious patterns
    for (const pattern of this.suspiciousPackagePatterns) {
      if (pattern.test(pkg.name)) {
        risk.issues.push(`Suspicious package name pattern: ${pkg.name}`);
        risk.riskLevel = 'medium';
      }
    }

    // Get package metadata
    try {
      const metadata = await this.getPackageMetadata(pkg);
      
      if (metadata) {
        // Check maintainer count
        if (metadata.maintainers && metadata.maintainers.length < 2) {
          risk.issues.push('Package has very few maintainers');
          risk.riskLevel = 'medium';
        }

        // Check last update
        if (metadata.lastModified) {
          const daysSinceUpdate = (Date.now() - new Date(metadata.lastModified)) / (1000 * 60 * 60 * 24);
          if (daysSinceUpdate > 365) {
            risk.issues.push('Package not updated in over a year');
            risk.riskLevel = 'medium';
          }
        }

        // Check download count
        if (metadata.weeklyDownloads && metadata.weeklyDownloads < 100) {
          risk.issues.push('Package has very low usage');
          risk.riskLevel = 'high';
        }

        // Check for known malware
        if (metadata.isKnownMalware) {
          risk.issues.push('Package flagged as potential malware');
          risk.riskLevel = 'critical';
        }
      }
    } catch (error) {
      risk.issues.push('Could not verify package metadata');
      risk.riskLevel = 'medium';
    }

    return risk;
  }

  /**
   * Get package metadata from registry APIs
   */
  async getPackageMetadata(pkg) {
    try {
      let registryUrl;
      
      if (pkg.type === 'npm') {
        registryUrl = `https://registry.npmjs.org/${pkg.name}`;
      } else if (pkg.type === 'pypi') {
        registryUrl = `https://pypi.org/pypi/${pkg.name}/json`;
      } else {
        return null;
      }

      const response = await fetch(registryUrl);
      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      
      if (pkg.type === 'npm') {
        return {
          maintainers: data.maintainers || [],
          lastModified: data.time?.modified,
          weeklyDownloads: null, // Would need separate API call
          isKnownMalware: false, // Would integrate with security databases
        };
      } else if (pkg.type === 'pypi') {
        return {
          maintainers: data.info?.maintainer_email ? [data.info.maintainer_email] : [],
          lastModified: data.info?.upload_time,
          weeklyDownloads: null, // PyPI doesn't provide this easily
          isKnownMalware: false,
        };
      }
    } catch (error) {
      console.error(`Error fetching metadata for ${pkg.name}:`, error);
      return null;
    }
  }

  /**
   * Detect if PR touches sensitive paths
   */
  analyzeSensitivePathAccess(changedFiles) {
    console.log('🔒 Checking for sensitive path access...');
    
    const sensitiveTouches = [];
    
    for (const file of changedFiles) {
      for (const sensitivePath of this.sensitivePaths) {
        if (file.filename.includes(sensitivePath)) {
          sensitiveTouches.push({
            file: file.filename,
            sensitivePath,
            changeType: file.status,
            riskLevel: this.getSensitivePathRiskLevel(sensitivePath),
          });
        }
      }
    }

    return {
      hasSensitiveChanges: sensitiveTouches.length > 0,
      sensitiveFiles: sensitiveTouches,
      riskScore: this.calculateSensitivePathRiskScore(sensitiveTouches),
    };
  }

  /**
   * Get risk level for sensitive path
   */
  getSensitivePathRiskLevel(path) {
    const criticalPaths = ['auth/', 'payment/', 'encryption/', '.env', 'secrets/'];
    const highPaths = ['config/', 'security/', 'admin/'];
    
    if (criticalPaths.some(p => path.includes(p))) return 'critical';
    if (highPaths.some(p => path.includes(p))) return 'high';
    return 'medium';
  }

  /**
   * Calculate risk score for sensitive path changes
   */
  calculateSensitivePathRiskScore(touches) {
    let score = 0;
    
    for (const touch of touches) {
      switch (touch.riskLevel) {
        case 'critical': score += 10; break;
        case 'high': score += 5; break;
        case 'medium': score += 2; break;
        default: score += 1;
      }
      
      // Higher risk for deletions and modifications
      if (touch.changeType === 'removed') score += 3;
      if (touch.changeType === 'modified') score += 2;
    }
    
    return Math.min(score, 100); // Cap at 100
  }

  /**
   * Detect insecure code patterns in diff
   */
  async detectInsecurePatterns(changedFiles, prData) {
    console.log('🛡️ Detecting insecure code patterns...');
    
    const vulnerabilities = [];
    
    for (const file of changedFiles) {
      if (!this.isCodeFile(file.filename)) continue;
      
      try {
        const fileVulns = await this.analyzeFileForVulnerabilities(file);
        vulnerabilities.push(...fileVulns);
      } catch (error) {
        console.error(`Error analyzing ${file.filename} for vulnerabilities:`, error);
      }
    }

    return {
      vulnerabilityCount: vulnerabilities.length,
      highSeverityCount: vulnerabilities.filter(v => v.severity === 'high').length,
      vulnerabilities,
    };
  }

  /**
   * Check if file is a code file that should be analyzed
   */
  isCodeFile(filename) {
    const codeExtensions = ['.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.cpp', '.c', '.cs', '.php', '.rb', '.go', '.rs'];
    return codeExtensions.some(ext => filename.endsWith(ext));
  }

  /**
   * Analyze file for security vulnerabilities
   */
  async analyzeFileForVulnerabilities(file) {
    const vulnerabilities = [];
    
    if (!file.patch) return vulnerabilities;
    
    // Get only the added lines (potential new vulnerabilities)
    const addedLines = file.patch.split('\n')
      .filter(line => line.startsWith('+'))
      .map(line => line.substring(1));

    const addedCode = addedLines.join('\n');
    
    if (!addedCode.trim()) return vulnerabilities;

    // Use AI to detect security patterns
    const prompt = `Analyze this code for security vulnerabilities. File: ${file.filename}

Code:
${addedCode.substring(0, 1000)}

Find SQL injection, XSS, hardcoded secrets, or crypto issues. Return ONLY valid JSON:

{"vulnerabilities":[{"type":"sql_injection","severity":"high","description":"Brief description"}]}

Or if none found: {"vulnerabilities":[]}`;

    try {
      const analysisText = await generateRawClaudeText(prompt, 1200);
      
      // Try multiple approaches to extract and parse JSON
      let result;
      try {
        result = this.parseAIResponse(analysisText, 'security analysis');
        if (!result) {
          console.warn('Failed to parse AI response, using fallback empty result');
          return vulnerabilities;
        }
      } catch (parseError) {
        console.error('Error parsing AI security analysis:', parseError);
        console.error('Raw AI response (first 500 chars):', analysisText.substring(0, 500));
        return vulnerabilities;
      }

      if (result.vulnerabilities && Array.isArray(result.vulnerabilities)) {
        for (const vuln of result.vulnerabilities) {
          vulnerabilities.push({
            file: file.filename,
            type: vuln.type,
            severity: vuln.severity || 'medium',
            line: vuln.line,
            description: vuln.description,
            recommendation: vuln.recommendation,
            codeSnippet: vuln.codeSnippet,
          });
        }
      }
    } catch (error) {
      console.error('Error in AI security analysis:', error);
    }

    return vulnerabilities;
  }

  /**
   * Calculate overall risk level
   */
  calculateOverallRisk(risks) {
    if (risks.some(r => r.riskLevel === 'critical')) return 'critical';
    if (risks.some(r => r.riskLevel === 'high')) return 'high';
    if (risks.some(r => r.riskLevel === 'medium')) return 'medium';
    return 'low';
  }

  /**
   * Detect performance regression patterns
   */
  async detectPerformanceRegressions(changedFiles, prData) {
    console.log('⚡ Analyzing performance regression risks...');
    
    const performanceIssues = [];
    
    for (const file of changedFiles) {
      if (!this.isCodeFile(file.filename)) continue;
      
      try {
        const addedLines = file.patch?.split('\n')
          .filter(line => line.startsWith('+'))
          .map(line => line.substring(1))
          .join('\n') || '';

        if (!addedLines.trim()) continue;

        const prompt = `Check this code for performance issues. File: ${file.filename}

Code:
${addedLines.substring(0, 800)}

Find nested loops, inefficient queries, or memory leaks. Return ONLY valid JSON:

{"performanceImpact":"medium","issues":[{"type":"nested_loops","description":"Brief issue description"}]}

Or if no issues: {"performanceImpact":"none","issues":[]}`;

        const analysisText = await generateRawClaudeText(prompt, 1200);
        
        try {
          const result = this.parseAIResponse(analysisText, 'performance analysis');
          if (!result) {
            console.warn('Failed to parse performance analysis, skipping file:', file.filename);
            continue;
          }
          
          if (result.performanceImpact && result.performanceImpact !== 'none') {
            performanceIssues.push({
              file: file.filename,
              impact: result.performanceImpact,
              issues: result.issues || [],
            });
          }
        } catch (parseError) {
          console.error('Error parsing performance analysis:', parseError);
        }
      } catch (error) {
        console.error(`Error analyzing performance for ${file.filename}:`, error);
      }
    }

    return {
      hasPerformanceRisks: performanceIssues.length > 0,
      highImpactCount: performanceIssues.filter(i => i.impact === 'high').length,
      issues: performanceIssues,
    };
  }
}

// Export singleton instance
export const securityAnalyzer = new SecurityAnalyzer();
