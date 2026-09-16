import { CheckCircle } from 'lucide-react';

export default function StepsSection() {
  return (
    <section id="how-it-works" className="py-20 bg-black relative overflow-hidden">
      <div className="absolute inset-0 grid-background opacity-30"></div>
      <div className="absolute top-1/4 right-1/3 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Get Production-Ready in Minutes
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Simple integration process designed for enterprise development teams
          </p>
        </div>
        
        <div className="max-w-6xl mx-auto">
          {/* Step 1 */}
          <div className="flex flex-col lg:flex-row items-center gap-12 mb-20">
            <div className="flex-1 order-2 lg:order-1">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center">
                  <span className="text-white text-2xl font-bold">1</span>
                </div>
                <h3 className="text-3xl font-bold text-white">Connect Your Repository</h3>
              </div>
              <p className="text-xl text-gray-300 mb-6">
                Link your GitHub repository with ViCode in just a few clicks. Our secure integration ensures your code stays private.
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span className="text-gray-300">Authorize GitHub integration</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span className="text-gray-300">Select repositories to monitor</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span className="text-gray-300">Configure review settings</span>
                </div>
              </div>
            </div>
            <div className="flex-1 order-1 lg:order-2">
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-blue-900/30 to-cyan-900/30 border border-blue-500/30 shadow-2xl p-8">
                <div className="space-y-6">
                  {/* Step visualization */}
                  <div className="flex items-center justify-center gap-4">
                    <div className="flex items-center gap-3 bg-blue-500/20 px-4 py-3 rounded-lg border border-blue-500/30">
                      <svg className="w-6 h-6 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0z" />
                      </svg>
                      <span className="text-sm font-semibold text-blue-300">GitHub</span>
                    </div>
                    <div className="flex-1 h-1 bg-gradient-to-r from-blue-500 to-cyan-400"></div>
                    <div className="flex items-center gap-3 bg-cyan-500/20 px-4 py-3 rounded-lg border border-cyan-500/30">
                      <svg className="w-6 h-6 text-cyan-400" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0z" />
                      </svg>
                      <span className="text-sm font-semibold text-cyan-300">ViCode</span>
                    </div>
                  </div>
                  
                  {/* Authorization flow */}
                  <div className="space-y-3">
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 flex items-center justify-center">
                          <span className="text-xs font-bold text-white">1</span>
                        </div>
                        <span className="text-sm font-semibold text-white">Authorize Integration</span>
                      </div>
                      <p className="text-xs text-gray-400 ml-11">Grant ViCode access to your repositories</p>
                    </div>
                    
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 flex items-center justify-center">
                          <span className="text-xs font-bold text-white">2</span>
                        </div>
                        <span className="text-sm font-semibold text-white">Select Repositories</span>
                      </div>
                      <p className="text-xs text-gray-400 ml-11">Choose which repos to monitor</p>
                    </div>
                    
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 flex items-center justify-center">
                          <span className="text-xs font-bold text-white">3</span>
                        </div>
                        <span className="text-sm font-semibold text-white">Configure Settings</span>
                      </div>
                      <p className="text-xs text-gray-400 ml-11">Set review preferences & webhooks</p>
                    </div>
                  </div>
                  
                  {/* Lock icon for security */}
                  <div className="flex items-center justify-center gap-2 text-xs text-green-400">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
                    </svg>
                    <span>End-to-end encrypted</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Step 2 */}
          <div className="flex flex-col lg:flex-row items-center gap-12 mb-20">
            <div className="flex-1">
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-green-900/30 to-emerald-900/30 border border-green-500/30 shadow-2xl p-8">
                <div className="space-y-6">
                  {/* PR creation workflow */}
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-full">
                      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50 mb-3">
                        <div className="text-xs font-mono text-green-400 mb-2">$ git commit -m "Feature update"</div>
                        <div className="text-xs font-mono text-gray-400">$ git push origin feature-branch</div>
                      </div>
                      
                      <div className="flex justify-center my-3">
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-1 h-6 bg-gradient-to-b from-green-500 to-emerald-400"></div>
                          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                          <div className="w-1 h-6 bg-gradient-to-b from-emerald-400 to-green-500"></div>
                        </div>
                      </div>
                      
                      <div className="bg-green-500/10 rounded-lg p-4 border border-green-500/30">
                        <div className="flex items-center gap-3 mb-3">
                          <svg className="w-5 h-5 text-green-400" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
                          </svg>
                          <span className="text-sm font-semibold text-green-300">Pull Request Created</span>
                        </div>
                        <p className="text-xs text-green-200 ml-8">ViCode automatically detects & starts analysis</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Processing status */}
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-gray-300 uppercase tracking-wide">Processing</div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                          <span className="text-xs text-gray-300">Code analysis</span>
                        </div>
                        <span className="text-xs text-gray-500">2.3s</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                          <span className="text-xs text-gray-300">Security scan</span>
                        </div>
                        <span className="text-xs text-gray-500">1.8s</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                          <span className="text-xs text-gray-300">Performance check</span>
                        </div>
                        <span className="text-xs text-yellow-500">processing...</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-400 rounded-2xl flex items-center justify-center">
                  <span className="text-white text-2xl font-bold">2</span>
                </div>
                <h3 className="text-3xl font-bold text-white">Create a Pull Request</h3>
              </div>
              <p className="text-xl text-gray-300 mb-6">
                Make your code changes and create a pull request as usual. ViCode automatically detects new PRs and starts the review process.
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span className="text-gray-300">Push your code changes</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span className="text-gray-300">Open pull request on GitHub</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span className="text-gray-300">ViCode detects new PR automatically</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Step 3 */}
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="flex-1 order-2 lg:order-1">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-400 rounded-2xl flex items-center justify-center">
                  <span className="text-white text-2xl font-bold">3</span>
                </div>
                <h3 className="text-3xl font-bold text-white">Get AI Review</h3>
              </div>
              <p className="text-xl text-gray-300 mb-6">
                Within seconds, receive comprehensive AI-powered feedback with bug detection, security analysis, and performance optimization suggestions.
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                  <span className="text-gray-300">AI analyzes your code changes</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                  <span className="text-gray-300">Detailed feedback posted as comments</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                  <span className="text-gray-300">Review completed in under 30 seconds</span>
                </div>
              </div>
            </div>
            <div className="flex-1 order-1 lg:order-2">
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-purple-900/30 to-pink-900/30 border border-purple-500/30 shadow-2xl p-8">
                <div className="space-y-6">
                  {/* AI Review Results */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-purple-300">AI Review Summary</span>
                      <span className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded">Completed</span>
                    </div>
                    
                    {/* Review findings */}
                    <div className="space-y-3">
                      <div className="bg-red-500/10 rounded-lg p-4 border border-red-500/30">
                        <div className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded bg-red-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-xs font-bold text-red-400">!</span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-red-300">Critical Issue</p>
                            <p className="text-xs text-red-200 mt-1">SQL Injection vulnerability in user input</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-yellow-500/10 rounded-lg p-4 border border-yellow-500/30">
                        <div className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded bg-yellow-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-xs font-bold text-yellow-400">⚠</span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-yellow-300">Warning</p>
                            <p className="text-xs text-yellow-200 mt-1">Performance optimization: Loop can be reduced</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-green-500/10 rounded-lg p-4 border border-green-500/30">
                        <div className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded bg-green-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <CheckCircle className="w-4 h-4 text-green-400" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-green-300">Best Practice</p>
                            <p className="text-xs text-green-200 mt-1">Good error handling implementation</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Review metrics */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-purple-500/20">
                    <div className="text-center py-2">
                      <div className="text-lg font-bold text-purple-400">3</div>
                      <div className="text-xs text-gray-400">Issues</div>
                    </div>
                    <div className="text-center py-2">
                      <div className="text-lg font-bold text-cyan-400">8</div>
                      <div className="text-xs text-gray-400">Comments</div>
                    </div>
                    <div className="text-center py-2">
                      <div className="text-lg font-bold text-green-400">1.5s</div>
                      <div className="text-xs text-gray-400">Time</div>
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
