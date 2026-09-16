import { CheckCircle, AlertCircle, Zap, Shield, TrendingUp, ArrowRight, Lightbulb } from 'lucide-react';

export default function FeaturesExamplesSection() {
  return (
    <section id="features" className="py-20 bg-black relative overflow-hidden">
      <div className="absolute inset-0 grid-background opacity-30"></div>
      <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-primary/10 rounded-full blur-3xl"></div>
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-purple-500 to-orange-400 bg-clip-text text-transparent">
            Enterprise-Grade Security Analysis
          </h2>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto">
            Production-ready AI that identifies vulnerabilities, generates unified diff patches, and integrates seamlessly into your existing workflow
          </p>
        </div>
        
        <div className="space-y-20 max-w-7xl mx-auto">
          {/* Auto-Fix System Feature */}
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 011-1h1a2 2 0 100-4H7a1 1 0 01-1-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
                  </svg>
                </div>
                <h3 className="text-3xl font-bold text-white">Auto-Fix System</h3>
              </div>
              <p className="text-xl text-gray-300 mb-6">
                Production-grade automated remediation. Our AI generates minimal unified diff patches following the same patterns as Sweep and CodeRabbit, then creates clean fix PRs with proper git workflow integration.
              </p>
              <div className="space-y-4">
                <div className="bg-gray-800/50 rounded-lg p-4 border-l-4 border-cyan-500">
                  <p className="text-cyan-400 font-medium">🔧 Automated PR Generation</p>
                  <p className="text-gray-300 text-sm mt-1">Creates fix/vicode-ai-pr-[number] branches with proper commit messages and linking</p>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-4 border-l-4 border-blue-500">
                  <p className="text-blue-400 font-medium">📋 Minimal Diff Patches</p>
                  <p className="text-gray-300 text-sm mt-1">Context-aware fixes that preserve formatting and only change what's necessary</p>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-4 border-l-4 border-green-500">
                  <p className="text-green-400 font-medium">
                    <CheckCircle className="inline w-4 h-4 mr-2" />
                    Enterprise Scale
                  </p>
                  <p className="text-gray-300 text-sm mt-1">Handles large files (20k+ lines) with intelligent chunking and batched processing</p>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="rounded-2xl overflow-hidden bg-gray-900 border border-gray-800 shadow-2xl">
                {/* Auto-Fix Demo */}
                <div className="aspect-video bg-gradient-to-br from-gray-900 via-gray-800 to-black p-6 flex flex-col justify-center">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-cyan-400">
                      <div className="w-8 h-8 bg-cyan-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="font-medium">Phase 1: Security Analysis Complete</span>
                    </div>
                    <div className="flex items-center gap-3 text-blue-400">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 011-1h1a2 2 0 100-4H7a1 1 0 01-1-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
                        </svg>
                      </div>
                      <span className="font-medium">Phase 2: Generating Fix Patches</span>
                    </div>
                    <div className="flex items-center gap-3 text-green-400">
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v6a2 2 0 002 2h6a2 2 0 002-2V9a2 2 0 00-2-2h-2m-5 5l2 2 4-4" />
                        </svg>
                      </div>
                      <span className="font-medium">Phase 3: Fix PR Created & Ready</span>
                    </div>
                    <div className="mt-6 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                      <div className="text-xs text-gray-400 mb-2">Auto-generated diff patch:</div>
                      <div className="font-mono text-xs text-green-400">
                        <div className="text-red-400">- const query = "SELECT * FROM users WHERE id = " + userId;</div>
                        <div className="text-green-400">+ const query = "SELECT * FROM users WHERE id = ?";</div>
                        <div className="text-green-400">+ const result = await db.query(query, [userId]);</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Advanced Security Analysis Feature */}
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <div className="rounded-2xl overflow-hidden bg-gray-900 border border-gray-800 shadow-2xl">
                {/* Advanced Security Demo */}
                <div className="aspect-video bg-gradient-to-br from-purple-900 via-red-900 to-orange-900 p-6 flex flex-col justify-center">
                  <div className="space-y-4">
                    <div className="text-center mb-4">
                      <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-3">
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                      <div className="text-white font-bold text-lg flex items-center gap-2">Risk Score: <AlertCircle className="w-5 h-5 text-red-500" /> High (75/100)</div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-3 bg-black/30 rounded-lg">
                        <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">3</span>
                        </div>
                        <div className="text-red-400 text-sm font-medium">Security Vulnerabilities</div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-black/30 rounded-lg">
                        <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">2</span>
                        </div>
                        <div className="text-orange-400 text-sm font-medium">Supply Chain Risks</div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-black/30 rounded-lg">
                        <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">1</span>
                        </div>
                        <div className="text-yellow-400 text-sm font-medium">Sensitive Path Modified</div>
                      </div>
                    </div>
                    <div className="mt-4 p-3 bg-black/50 rounded-lg border border-red-500/30">
                      <div className="text-xs text-red-400 font-mono">
                      <div className="text-xs text-red-400 font-mono flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        SQL Injection: auth/login.js:42
                      </div>
                      </div>
                      <div className="text-xs text-orange-400 font-mono">
                        📦 Suspicious Package: test-utils@1.0.0
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h3 className="text-3xl font-bold text-white">Advanced Security Analysis</h3>
              </div>
              <p className="text-xl text-gray-300 mb-6">
                Multi-layered security analysis that integrates with your CI/CD pipeline. Combines static analysis, dependency scanning, and behavioral pattern detection to provide comprehensive risk assessment.
              </p>
              <div className="space-y-4">
                <div className="bg-gray-800/50 rounded-lg p-4 border-l-4 border-red-500">
                  <p className="text-red-400 font-medium flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    SAST + Behavioral Analysis
                  </p>
                  <p className="text-gray-300 text-sm mt-1">Detects OWASP Top 10 vulnerabilities with context-aware AI reasoning</p>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-4 border-l-4 border-orange-500">
                  <p className="text-orange-400 font-medium">📦 Supply-Chain Intelligence</p>
                  <p className="text-gray-300 text-sm mt-1">Real-time npm/PyPI metadata analysis with maintainer risk scoring</p>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-4 border-l-4 border-yellow-500">
                  <p className="text-yellow-400 font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Critical Path Detection
                  </p>
                  <p className="text-gray-300 text-sm mt-1">Automatically flags changes to authentication, payments, and encryption logic</p>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-4 border-l-4 border-purple-500">
                  <p className="text-purple-400 font-medium flex items-center gap-2">
                    <Zap className="w-4 h-4" />
                    Performance Regression Detection
                  </p>
                  <p className="text-gray-300 text-sm mt-1">Identifies O(n²) complexity increases and expensive operations in hot paths</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Performance Optimization Feature */}
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-cyan-400 rounded-2xl flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="text-3xl font-bold text-white">Performance Optimization</h3>
              </div>
              <p className="text-xl text-gray-300 mb-6">
                Get suggestions for improving code performance, reducing complexity, and optimizing resource usage for better efficiency.
              </p>
              <div className="space-y-4">
                <div className="bg-gray-800/50 rounded-lg p-4 border-l-4 border-green-500">
                  <p className="text-green-400 font-medium flex items-center gap-2">
                    <Zap className="w-4 h-4" />
                    Performance improvement suggested
                  </p>
                  <p className="text-gray-300 text-sm mt-1">Consider using Map instead of nested loops for O(1) lookup</p>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-4 border-l-4 border-blue-500">
                  <p className="text-blue-400 font-medium flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Optimization opportunity
                  </p>
                  <p className="text-gray-300 text-sm mt-1">Database query can be optimized with proper indexing</p>
                </div>
              </div>
            </div>
            <div>
              <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-green-900/30 to-cyan-900/30 border border-green-500/30 shadow-2xl p-8">
                {/* Performance Analysis Demo */}
                <div className="space-y-6">
                  <div className="text-center mb-4">
                    <div className="text-sm font-semibold text-green-400 mb-2">PERFORMANCE METRICS</div>
                    <div className="text-2xl font-bold text-white">Before vs After</div>
                  </div>
                  
                  {/* Performance comparison */}
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-red-500/10 rounded-lg p-3 border border-red-500/30">
                        <div className="text-xs text-red-400 font-semibold mb-2 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Inefficient</div>
                        <div className="text-lg font-bold text-red-300">1.2s</div>
                        <div className="text-xs text-red-200">Response time</div>
                      </div>
                      <div className="bg-green-500/10 rounded-lg p-3 border border-green-500/30">
                        <div className="text-xs text-green-400 font-semibold mb-2 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Optimized
                        </div>
                        <div className="text-lg font-bold text-green-300">340ms</div>
                        <div className="text-xs text-green-200">Response time</div>
                      </div>
                    </div>
                    
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="text-xs font-semibold text-gray-400 mb-3">DETECTED ISSUES</div>
                      <div className="space-y-2">
                        <div className="flex items-start gap-2">
                          <span className="text-red-400 text-sm font-bold flex items-center gap-1">
                            <ArrowRight className="w-4 h-4" />
                          </span>
                          <div>
                            <p className="text-sm text-gray-300">O(n²) Loop detected in processing</p>
                            <p className="text-xs text-gray-500">Line 45: Nested loops can be optimized</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="text-orange-400 text-sm font-bold flex items-center gap-1">
                            <ArrowRight className="w-4 h-4" />
                          </span>
                          <div>
                            <p className="text-sm text-gray-300">Missing database index on query</p>
                            <p className="text-xs text-gray-500">Line 78: Add index for userId column</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Suggested optimization */}
                  <div className="bg-gradient-to-r from-green-500/10 to-cyan-500/10 rounded-lg p-4 border border-green-500/30">
                    <div className="text-xs font-semibold text-green-400 mb-2 flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      OPTIMIZATION SUGGESTION
                    </div>
                    <div className="text-xs text-gray-300 font-mono">
                      <div className="text-red-400 mb-1">- for (let i = 0; i &lt; data.length; i++) {'{}'}</div>
                      <div className="text-red-400 mb-2">-   for (let j = 0; j &lt; users.length; j++) {'{}'}</div>
                      <div className="text-green-400 mb-1">+ const userMap = new Map(users.map(u =&gt; [u.id, u]));</div>
                      <div className="text-green-400">+ data.forEach(item =&gt; userMap.get(item.userId))</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Code Quality Feature */}
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-purple-900/30 to-pink-900/30 border border-purple-500/30 shadow-2xl p-8">
                {/* Code Quality Analysis Demo */}
                <div className="space-y-6">
                  <div className="text-center mb-4">
                    <div className="text-sm font-semibold text-purple-400 mb-2">CODE QUALITY REPORT</div>
                    <div className="text-2xl font-bold text-white">Quality Score: 78/100</div>
                  </div>
                  
                  {/* Quality metrics */}
                  <div className="space-y-3">
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-semibold text-gray-300">Maintainability</span>
                        <span className="text-sm font-bold text-green-400">85%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full w-[85%] bg-gradient-to-r from-green-500 to-green-400"></div>
                      </div>
                    </div>
                    
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-semibold text-gray-300">Complexity</span>
                        <span className="text-sm font-bold text-yellow-400">72%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full w-[72%] bg-gradient-to-r from-yellow-500 to-yellow-400"></div>
                      </div>
                    </div>
                    
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-semibold text-gray-300">Test Coverage</span>
                        <span className="text-sm font-bold text-blue-400">92%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full w-[92%] bg-gradient-to-r from-blue-500 to-blue-400"></div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Issues found */}
                  <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                    <div className="text-xs font-semibold text-gray-400 mb-3">IDENTIFIED ISSUES</div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full bg-yellow-500/30 flex items-center justify-center">
                          <span className="text-xs text-yellow-400 flex items-center">
                            <AlertCircle className="w-3 h-3 mr-1" />
                          </span>
                        </div>
                        <span className="text-sm text-gray-300">Function too complex (NCC: 12)</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full bg-blue-500/30 flex items-center justify-center">
                          <span className="text-xs text-blue-400">ℹ</span>
                        </div>
                        <span className="text-sm text-gray-300">Missing error handling in try-catch</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full bg-green-500/30 flex items-center justify-center">
                          <span className="text-xs text-green-400 flex items-center">
                            <CheckCircle className="w-3 h-3 mr-1" />
                          </span>
                        </div>
                        <span className="text-sm text-gray-300">Good naming conventions</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Suggestions */}
                  <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg p-4 border border-purple-500/30">
                    <div className="text-xs font-semibold text-purple-400 mb-2 flex items-center gap-1">
                      <Lightbulb className="w-3 h-3" />
                      SUGGESTIONS
                    </div>
                    <ul className="text-xs space-y-1 text-gray-300">
                      <li>• Extract large function into smaller components</li>
                      <li>• Add JSDoc comments for better documentation</li>
                      <li>• Consider using TypeScript for type safety</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-400 rounded-2xl flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-3xl font-bold text-white">Code Quality</h3>
              </div>
              <p className="text-xl text-gray-300 mb-6">
                Ensure consistent code style, adherence to best practices, and maintainable architecture across your entire codebase.
              </p>
              <div className="space-y-4">
                <div className="bg-gray-800/50 rounded-lg p-4 border-l-4 border-purple-500">
                  <p className="text-purple-400 font-medium">📋 Best practice suggestion</p>
                  <p className="text-gray-300 text-sm mt-1">Consider using async/await for better readability</p>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-4 border-l-4 border-pink-500">
                  <p className="text-pink-400 font-medium flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Code style improvement
                  </p>
                  <p className="text-gray-300 text-sm mt-1">Function complexity can be reduced by extracting helper methods</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
