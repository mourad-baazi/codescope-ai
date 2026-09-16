import { Shield } from 'lucide-react';

export default function TutorialSection() {
  return (
    <section className="py-24 bg-black relative overflow-hidden border-t border-white/5">
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-5xl mx-auto">
          {/* Section header — left aligned */}
          <div className="mb-12">
            <p className="text-xs font-mono uppercase tracking-widest text-primary mb-4">Live Demo</p>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              What a review looks like
            </h2>
            <p className="text-base text-gray-500 max-w-xl">
              Real output from the pipeline analyzing a test PR with intentional vulnerabilities.
            </p>
          </div>

          {/* Main demo terminal */}
          <div className="relative rounded-none overflow-hidden bg-black border border-white/10">
            <div className="relative p-6">
              {/* Terminal header */}
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-white/10">
                <span className="text-xs text-gray-600 font-mono">CodeScopeAI Comprehensive Review</span>
              </div>

              {/* GitHub Issue Style Header */}
              <div className="mb-6 pb-4 border-b border-white/10">
                <div className="flex items-center gap-2 mb-3">
                  <span className="inline-block px-2 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-mono">Open</span>
                  <span className="text-sm text-gray-500">merge 0 commits into</span>
                  <span className="text-sm text-primary cursor-pointer hover:underline font-mono">dev</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600 font-mono">
                  commented · 7 months ago
                </div>
              </div>

              {/* Main Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {/* Left Column - Review Details */}
                <div className="lg:col-span-2 space-y-4">
                  {/* Review Header */}
                  <div className="bg-white/[0.02] p-4 border border-white/5">
                    <h4 className="text-sm font-semibold text-white mb-3 font-mono">Review Summary</h4>
                    <div className="text-xs text-gray-400 space-y-1 font-mono">
                      <div>Overall Risk Score: <span className="text-primary">Medium (45/100)</span></div>
                      <div className="flex gap-4 mt-2">
                        <span>Code Quality: <span className="text-white font-semibold">76/100</span></span>
                      </div>
                    </div>
                  </div>

                  {/* Security Analysis Section */}
                  <div className="bg-white/[0.02] p-4 border border-white/5 space-y-3">
                    <h5 className="text-sm font-semibold text-white flex items-center gap-2 font-mono">
                      <Shield className="w-4 h-4 text-red-400" />
                      Security Analysis
                    </h5>
                    
                    <div className="space-y-2 text-xs font-mono">
                      <div className="flex items-start gap-3 p-2 border-l-2 border-red-500 bg-red-500/5">
                        <div>
                          <div className="text-red-300 font-semibold">3 high-severity</div>
                          <div className="text-red-400/70">SQLi in test-it</div>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3 p-2 border-l-2 border-orange-500 bg-orange-500/5">
                        <div>
                          <div className="text-orange-300 font-semibold">hardcoded secret</div>
                          <div className="text-orange-400/70">AWS key in level.in</div>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3 p-2 border-l-2 border-yellow-500 bg-yellow-500/5">
                        <div>
                          <div className="text-yellow-300 font-semibold">hardcoded secret</div>
                          <div className="text-yellow-400/70">AWS secret key in source code</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Vulnerability Details */}
                  <div className="bg-white/[0.02] p-4 border border-white/5 space-y-2 text-xs font-mono">
                    <h5 className="text-sm font-semibold text-white mb-3 font-mono">Vulnerability Detail</h5>
                    
                    <div className="border-l-2 border-red-500 pl-3 py-2">
                      <div className="text-red-300 font-semibold">sql injection in test.js</div>
                      <div className="text-gray-500 mt-1">SQL query directly using string concatenation with unvalidated user input. Vulnerable to injection attacks.</div>
                    </div>

                    <div className="border-l-2 border-orange-500 pl-3 py-2 mt-3">
                      <div className="text-orange-300 font-semibold">hardcoded secret in level.in</div>
                      <div className="text-gray-500 mt-1">AWS secret key hardcoded in source code. Exposed credentials can lead to unauthorized account access.</div>
                    </div>

                    <div className="border-l-2 border-yellow-500 pl-3 py-2 mt-3">
                      <div className="text-yellow-300 font-semibold">API key hardcoded</div>
                      <div className="text-gray-500 mt-1">Database password hardcoded in plain text, directly embedded in code.</div>
                    </div>

                    <div className="border-l-2 border-red-500 pl-3 py-2 mt-3">
                      <div className="text-red-300 font-semibold">sql injection in test.js</div>
                      <div className="text-gray-500 mt-1">SQL query using string concatenation with user input without parameterized queries.</div>
                    </div>
                  </div>

                  <div className="text-xs text-gray-600 py-3 border-t border-white/5 font-mono">
                    Powered by CodeScopeAI
                  </div>
                </div>

                {/* Right Column - Status */}
                <div className="space-y-3">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-center px-4 py-3 bg-red-500/10 border border-red-500/20 font-mono">
                      <span className="text-red-400 text-xs font-bold tracking-wider uppercase">Security Analysis</span>
                    </div>

                    <div className="flex items-center justify-center px-4 py-3 bg-yellow-500/10 border border-yellow-500/20 font-mono">
                      <span className="text-yellow-400 text-xs font-bold tracking-wider uppercase">Performance Check</span>
                    </div>

                    <div className="flex items-center justify-center px-4 py-3 bg-primary/10 border border-primary/20 font-mono">
                      <span className="text-primary text-xs font-bold tracking-wider uppercase">Detailed Scoring</span>
                    </div>

                    {/* Stats */}
                    <div className="border border-white/10 p-4 space-y-3 mt-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-400 font-mono">3</div>
                        <div className="text-xs text-gray-600 font-mono">Critical Issues</div>
                      </div>
                      <div className="h-px bg-white/5"></div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-400 font-mono">2</div>
                        <div className="text-xs text-gray-600 font-mono">Warnings</div>
                      </div>
                      <div className="h-px bg-white/5"></div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary font-mono">8</div>
                        <div className="text-xs text-gray-600 font-mono">Suggestions</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
