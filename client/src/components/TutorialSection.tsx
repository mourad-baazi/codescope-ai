import { CheckCircle, AlertCircle, Shield, Lightbulb } from 'lucide-react';

export default function TutorialSection() {
  return (
    <section className="py-20 bg-black relative overflow-hidden">
      <div className="absolute inset-0 grid-background opacity-30"></div>
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            See CodeScopeAI in Action
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Watch how our AI performs comprehensive security analysis and generates automated fixes in real-time
          </p>
        </div>
        
        <div className="max-w-5xl mx-auto">
          <div className="relative rounded-2xl overflow-hidden bg-black border border-gray-800 shadow-2xl">
            {/* Main Demo Screen */}
            <div className="relative p-6 bg-gradient-to-b from-gray-900/50 to-black">
              {/* Terminal-like Header */}
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-800">
                <div className="flex gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
                <span className="text-xs text-gray-500 ml-3">CodeScopeAI Comprehensive Review</span>
              </div>

              {/* GitHub Issue Style Header */}
              <div className="mb-6 pb-4 border-b border-gray-800">
                <div className="flex items-center gap-2 mb-3">
                  <span className="inline-block px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded font-semibold">Open</span>
                  <span className="text-sm text-gray-400">title is merge 0 commits into</span>
                  <span className="text-sm text-blue-400 cursor-pointer hover:underline">dev</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-gray-600" />
                    commented • 7 months ago
                  </span>
                </div>
              </div>

              {/* Main Content Grid */}
              <div className="grid grid-cols-3 gap-6 mb-6">
                {/* Left Column - Review Details */}
                <div className="col-span-2 space-y-4">
                  {/* ViCode Review Header */}
                  <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-800">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-5 h-5 bg-blue-500 rounded flex items-center justify-center">
                        <span className="text-white text-xs flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-white">CodeScopeAI Comprehensive Review</h4>
                    </div>
                    <div className="text-xs text-gray-400 space-y-1">
                      <div>Overall Risk Score: <span className="text-yellow-400">Medium (45/100)</span></div>
                      <div className="flex gap-4 mt-2">
                        <span className="flex items-center gap-2">Code Quality: <span className="text-cyan-400 font-semibold">76/100</span></span>
                      </div>
                    </div>
                  </div>

                  {/* Security Analysis Section */}
                  <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-800 space-y-3">
                    <h5 className="text-sm font-semibold text-white flex items-center gap-2">
                      <span className="text-red-400 flex items-center">
                        <Shield className="w-4 h-4" />
                      </span>
                      Security Analysis
                    </h5>
                    
                    {/* Severity Items */}
                    <div className="space-y-2 text-xs">
                      <div className="flex items-start gap-3 p-2 bg-red-500/10 rounded border border-red-500/20">
                        <span className="text-red-400 font-bold">▸</span>
                        <div>
                          <div className="text-red-300 font-semibold">3 high-severity</div>
                          <div className="text-red-400">SQLi in test-it</div>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3 p-2 bg-orange-500/10 rounded border border-orange-500/20">
                        <span className="text-orange-400 font-bold">▸</span>
                        <div>
                          <div className="text-orange-300 font-semibold">3 high-severity</div>
                          <div className="text-orange-400">hardcoded secret in level.in</div>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3 p-2 bg-yellow-500/10 rounded border border-yellow-500/20">
                        <span className="text-yellow-400 font-bold">▸</span>
                        <div>
                          <div className="text-yellow-300 font-semibold">hardcoded secret in level.in</div>
                          <div className="text-yellow-400">AWS secret key hardcoded in source code</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Vulnerability Details */}
                  <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-800 space-y-2 text-xs">
                    <h5 className="text-sm font-semibold text-white mb-3">Security Vulnerabilities</h5>
                    
                    {/* SQL Injection */}
                    <div className="border-l-4 border-red-500 pl-3 py-2">
                      <div className="text-red-300 font-semibold">sql injection in test.js</div>
                      <div className="text-gray-400 mt-1">SQL query directly using string concatenation with unvalidated user input (user_id). Vulnerable to SQL injection attacks.</div>
                      <div className="text-gray-500 mt-2 flex items-center gap-1">
                        <Lightbulb className="w-3 h-3" />
                        Recommendation: undefined
                      </div>
                    </div>

                    {/* Hardcoded Secret */}
                    <div className="border-l-4 border-orange-500 pl-3 py-2 mt-3">
                      <div className="text-orange-300 font-semibold">hardcoded secret in level.in</div>
                      <div className="text-gray-400 mt-1">AWS secret key hardcoded in source code. AKIAIOSFODNN7EXAMPLE. Exposed credentials can lead to unauthorized AWS account access.</div>
                      <div className="text-gray-500 mt-2 flex items-center gap-1">
                        <Lightbulb className="w-3 h-3" />
                        Recommendation: undefined
                      </div>
                    </div>

                    {/* Open API Key */}
                    <div className="border-l-4 border-yellow-500 pl-3 py-2 mt-3">
                      <div className="text-yellow-300 font-semibold">Open API key hardcoded in source code</div>
                      <div className="text-gray-400 mt-1">Database password hardcoded in plain text, as it's directly embedded in code. AKIAIOSFODNN7EXAMPLE. Exposed credentials can lead to unauthorized access.</div>
                      <div className="text-gray-500 mt-2 flex items-center gap-1">
                        <Lightbulb className="w-3 h-3" />
                        Recommendation: undefined
                      </div>
                    </div>

                    {/* SQL Injection */}
                    <div className="border-l-4 border-red-500 pl-3 py-2 mt-3">
                      <div className="text-red-300 font-semibold">sql injection in test.js</div>
                      <div className="text-gray-400 mt-1">SQL query using string concatenation with user input (user_id). Directly interpolates user input into SQL query using + string operator without parameterized queries.</div>
                      <div className="text-gray-500 mt-2 flex items-center gap-1">
                        <Lightbulb className="w-3 h-3" />
                        Recommendation: undefined
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="text-xs text-gray-500 text-center py-3 border-t border-gray-800">
                    <div>Powered by CodeScopeAI • Advanced Security & Quality Analysis</div>
                    <a href="#" className="text-blue-400 hover:underline">See detailed report</a>
                  </div>
                </div>

                {/* Right Column - Status Badges */}
                <div className="col-span-1 space-y-3">
                  <div className="flex flex-col gap-3">
                    {/* Security Analysis Badge */}
                    <div className="flex items-center justify-center px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 rounded-lg shadow-lg hover:shadow-xl transition-shadow cursor-pointer group">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-white rounded-full group-hover:scale-125 transition-transform"></div>
                        <span className="text-white text-xs font-bold tracking-wide">SECURITY ANALYSIS</span>
                      </div>
                    </div>

                    {/* Performance Check Badge */}
                    <div className="flex items-center justify-center px-4 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg shadow-lg hover:shadow-xl transition-shadow cursor-pointer group">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-white rounded-full group-hover:scale-125 transition-transform"></div>
                        <span className="text-white text-xs font-bold tracking-wide">PERFORMANCE CHECK</span>
                      </div>
                    </div>

                    {/* Detailed Scoring Badge */}
                    <div className="flex items-center justify-center px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg hover:shadow-xl transition-shadow cursor-pointer group">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-white rounded-full group-hover:scale-125 transition-transform"></div>
                        <span className="text-white text-xs font-bold tracking-wide">DETAILED SCORING</span>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="bg-gray-900/80 rounded-lg p-4 border border-gray-800 space-y-3 mt-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-400">3</div>
                        <div className="text-xs text-gray-400">Critical Issues</div>
                      </div>
                      <div className="h-px bg-gray-800"></div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-400">2</div>
                        <div className="text-xs text-gray-400">Warnings</div>
                      </div>
                      <div className="h-px bg-gray-800"></div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-400">8</div>
                        <div className="text-xs text-gray-400">Suggestions</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none rounded-2xl"></div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <div className="text-center p-6 bg-gray-900/50 rounded-xl border border-gray-800">
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <span className="text-white font-bold">1</span>
              </div>
              <h3 className="text-lg font-semibold mb-2 text-white">Setup & Install</h3>
              <p className="text-gray-400 text-sm">Connect your GitHub repositories in under 2 minutes</p>
            </div>
            
            <div className="text-center p-6 bg-gray-900/50 rounded-xl border border-gray-800">
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <span className="text-white font-bold">2</span>
              </div>
              <h3 className="text-lg font-semibold mb-2 text-white">Configure Rules</h3>
              <p className="text-gray-400 text-sm">Customize AI review settings for your team's needs</p>
            </div>
            
            <div className="text-center p-6 bg-gray-900/50 rounded-xl border border-gray-800">
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <span className="text-white font-bold">3</span>
              </div>
              <h3 className="text-lg font-semibold mb-2 text-white">Get Reviews</h3>
              <p className="text-gray-400 text-sm">Receive instant AI feedback on every pull request</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
