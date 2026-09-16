import { ArrowRight, Github, Terminal, ChevronRight } from "lucide-react";
import { SiReact, SiTypescript, SiExpress, SiSupabase } from "react-icons/si";
import { Link } from "wouter";

export default function HeroSection() {
  const techBadges = [
    { name: "React", icon: SiReact, color: "text-cyan-400" },
    { name: "TypeScript", icon: SiTypescript, color: "text-blue-400" },
    { name: "Express", icon: SiExpress, color: "text-gray-300" },
    { name: "Supabase", icon: SiSupabase, color: "text-emerald-400" },
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16 bg-black">
      <div className="absolute inset-0 grid-background"></div>
      
      {/* Ambient glow orbs */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse-glow"></div>
      <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-violet-500/15 rounded-full blur-[120px] animate-pulse-glow" style={{ animationDelay: '2s' }}></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-500/10 rounded-full blur-[100px] animate-pulse-glow" style={{ animationDelay: '4s' }}></div>

      <div className="relative z-10 container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left — Text Content */}
            <div>
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2 mb-8 animate-fade-in-down">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-300">FULL-STACK AI PROJECT</span>
              </div>

              {/* Headline */}
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 tracking-tight animate-fade-in-up" style={{ animationDelay: '0.2s', opacity: 0 }}>
                AI-Powered{" "}
                <span className="bg-gradient-to-r from-primary via-blue-400 to-violet-400 bg-clip-text text-transparent">
                  Code Review
                </span>{" "}
                Pipeline
              </h1>

              {/* Subtitle */}
              <p className="text-lg md:text-xl text-gray-400 mb-8 leading-relaxed max-w-xl animate-fade-in-up" style={{ animationDelay: '0.4s', opacity: 0 }}>
                Automatically reviews pull requests using Claude AI — catches security vulnerabilities, 
                generates auto-fix PRs, and posts detailed reviews directly on GitHub.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mb-12 animate-fade-in-up" style={{ animationDelay: '0.6s', opacity: 0 }}>
                <Link href="/login">
                  <button
                    className="group relative flex items-center gap-3 px-8 py-4 bg-primary hover:bg-primary/90 border border-primary hover:border-primary/80 rounded-xl text-white font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/50"
                    data-testid="button-view-dashboard"
                  >
                    <span className="text-base">View Live Dashboard</span>
                    <ArrowRight className="w-5 h-5 text-white group-hover:translate-x-1 transition-transform duration-300" />
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </button>
                </Link>
                <a href="#architecture">
                  <button
                    className="group relative flex items-center gap-3 px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl text-white font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-white/10"
                    data-testid="button-view-architecture"
                  >
                    <Github className="w-5 h-5 text-primary" />
                    <span className="text-base">Explore Architecture</span>
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </button>
                </a>
              </div>

              {/* Tech Badges */}
              <div className="flex flex-wrap gap-3 animate-fade-in-up" style={{ animationDelay: '0.8s', opacity: 0 }}>
                {techBadges.map((tech, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 hover:bg-white/[0.06] hover:border-white/20 transition-all duration-300"
                    data-testid={`badge-tech-${tech.name.toLowerCase()}`}
                  >
                    <tech.icon className={`w-4 h-4 ${tech.color}`} />
                    <span className="text-xs font-medium text-gray-400">{tech.name}</span>
                  </div>
                ))}
                <div className="flex items-center gap-2 bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 hover:bg-white/[0.06] hover:border-white/20 transition-all duration-300">
                  <span className="text-xs font-medium text-violet-400">Claude AI</span>
                </div>
                <div className="flex items-center gap-2 bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 hover:bg-white/[0.06] hover:border-white/20 transition-all duration-300">
                  <Github className="w-4 h-4 text-gray-300" />
                  <span className="text-xs font-medium text-gray-400">GitHub Apps</span>
                </div>
              </div>
            </div>

            {/* Right — Terminal Demo */}
            <div className="animate-fade-in-up" style={{ animationDelay: '0.5s', opacity: 0 }}>
              <div className="relative">
                {/* Glow behind terminal */}
                <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-violet-500/20 to-cyan-500/20 rounded-3xl blur-2xl opacity-50 animate-pulse-glow"></div>
                
                {/* Terminal */}
                <div className="relative bg-gray-950 border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                  {/* Title bar */}
                  <div className="flex items-center gap-2 px-4 py-3 bg-white/[0.03] border-b border-white/10">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 bg-red-500/80 rounded-full"></div>
                      <div className="w-3 h-3 bg-yellow-500/80 rounded-full"></div>
                      <div className="w-3 h-3 bg-green-500/80 rounded-full"></div>
                    </div>
                    <span className="text-xs text-gray-500 ml-2 font-mono">webhook_handler.ts</span>
                  </div>

                  {/* Content */}
                  <div className="p-5 space-y-4 font-mono text-xs leading-relaxed">
                    {/* Webhook Event */}
                    <div>
                      <div className="flex items-center gap-2 text-gray-500 mb-2">
                        <Terminal className="w-3.5 h-3.5" />
                        <span>Incoming webhook event</span>
                      </div>
                      <div className="bg-white/[0.02] rounded-lg p-3 border border-white/5">
                        <div className="text-emerald-400">
                          <span className="text-gray-500">{'{'}</span> event: <span className="text-amber-300">"pull_request.opened"</span>
                        </div>
                        <div className="text-emerald-400 ml-4">
                          repo: <span className="text-amber-300">"acme/payments-api"</span>
                        </div>
                        <div className="text-emerald-400 ml-4">
                          files_changed: <span className="text-cyan-300">7</span>
                        </div>
                        <div className="text-gray-500">{'}'}</div>
                      </div>
                    </div>

                    {/* Processing steps */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-gray-400">Filtering files...</span>
                        <span className="text-gray-600">skipped 2 (lock files)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-gray-400">Priority scan...</span>
                        <span className="text-yellow-500">auth.ts → HIGH</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-gray-400">Claude analysis...</span>
                        <span className="text-cyan-400">3 issues found</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ChevronRight className="w-3.5 h-3.5 text-red-400" />
                        <span className="text-gray-400">Security scan...</span>
                        <span className="text-red-400">1 SQL injection</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-gray-400">Auto-fix PR...</span>
                        <span className="text-emerald-400">#142 opened</span>
                      </div>
                    </div>

                    {/* Result */}
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                        <span>✓</span>
                        <span>Review posted to PR #141</span>
                      </div>
                      <div className="text-gray-500 mt-1 ml-5">
                        Completed in <span className="text-white">12.4s</span> • Risk score: <span className="text-yellow-400">45/100</span>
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
