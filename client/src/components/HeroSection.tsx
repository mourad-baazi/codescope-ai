import { Link } from "wouter";

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden pt-16 bg-black">
      <div className="relative z-10 container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left — Text Content */}
            <div>
              {/* Headline */}
              <h1 className="hero-enter hero-enter-1 text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 tracking-tight leading-[0.95]">
                AI-Powered
                <br />
                Code Review
                <br />
                <span className="text-primary">Pipeline</span>
              </h1>

              {/* Subtitle */}
              <p className="hero-enter hero-enter-2 text-base md:text-lg text-gray-400 mb-8 leading-relaxed max-w-lg">
                Automatically reviews pull requests using Claude AI.
                Catches SQL injection, hardcoded secrets, and XSS.
                Generates auto-fix PRs. Posts findings directly on GitHub.
              </p>

              {/* CTA Buttons */}
              <div className="hero-enter hero-enter-3 flex flex-col sm:flex-row gap-4 mb-12">
                <Link href="/login">
                  <button
                    className="flex items-center gap-3 px-8 py-4 bg-primary text-black font-mono text-sm uppercase tracking-wider font-semibold rounded-none border-b-4 border-primary/60 hover:border-primary hover:bg-primary/90 transition-all duration-200"
                    data-testid="button-view-dashboard"
                  >
                    View Live Dashboard
                    <span className="text-lg">&#8594;</span>
                  </button>
                </Link>
                <a href="#architecture">
                  <button
                    className="flex items-center gap-3 px-8 py-4 bg-transparent text-white font-mono text-sm uppercase tracking-wider font-semibold rounded-none border border-white/20 hover:border-primary hover:text-primary transition-all duration-200"
                    data-testid="button-view-architecture"
                  >
                    Explore Architecture
                  </button>
                </a>
              </div>
            </div>

            {/* Right — Terminal Demo */}
            <div className="hero-enter hero-enter-4">
              <div className="relative">
                {/* Terminal */}
                <div className="relative bg-gray-950 border border-white/10 rounded-none overflow-hidden">
                  {/* Title bar */}
                  <div className="flex items-center gap-2 px-4 py-3 bg-white/[0.03] border-b border-white/10">
                    <span className="text-xs text-gray-600 font-mono">webhook_handler.ts</span>
                  </div>

                  {/* Content */}
                  <div className="p-5 space-y-4 font-mono text-xs leading-relaxed">
                    {/* Webhook Event */}
                    <div>
                      <div className="flex items-center gap-2 text-gray-600 mb-2">
                        <span className="text-primary">$</span>
                        <span>Incoming webhook event</span>
                      </div>
                      <div className="bg-white/[0.02] rounded-none p-3 border border-white/5">
                        <div className="text-emerald-400">
                          <span className="text-gray-600">{'{'}</span> event: <span className="text-amber-300">"pull_request.opened"</span>
                        </div>
                        <div className="text-emerald-400 ml-4">
                          repo: <span className="text-amber-300">"acme/payments-api"</span>
                        </div>
                        <div className="text-emerald-400 ml-4">
                          files_changed: <span className="text-cyan-300">7</span>
                        </div>
                        <div className="text-gray-600">{'}'}</div>
                      </div>
                    </div>

                    {/* Processing steps */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-primary">&gt;</span>
                        <span className="text-gray-400">Filtering files...</span>
                        <span className="text-gray-600">skipped 2 (lock files)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-primary">&gt;</span>
                        <span className="text-gray-400">Priority scan...</span>
                        <span className="text-yellow-500">auth.ts → HIGH</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-primary">&gt;</span>
                        <span className="text-gray-400">Claude analysis...</span>
                        <span className="text-cyan-400">3 issues found</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-red-400">&gt;</span>
                        <span className="text-gray-400">Security scan...</span>
                        <span className="text-red-400">1 SQL injection</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-400">&gt;</span>
                        <span className="text-gray-400">Auto-fix PR...</span>
                        <span className="text-emerald-400">#142 opened</span>
                      </div>
                    </div>

                    {/* Result */}
                    <div className="border-l-2 border-emerald-500 pl-3 py-2">
                      <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                        <span>&#10003;</span>
                        <span>Review posted to PR #141</span>
                      </div>
                      <div className="text-gray-600 mt-1 ml-5">
                        Completed in <span className="text-white">12.4s</span> · Risk score: <span className="text-yellow-400">45/100</span>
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
