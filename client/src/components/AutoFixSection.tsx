import { Zap, GitBranch, CheckCircle } from "lucide-react";

export default function AutoFixSection() {
  return (
    <section className="py-20 bg-black relative overflow-hidden">
      <div className="absolute inset-0 grid-background opacity-20"></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl"></div>
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 rounded-full px-4 py-2 mb-6">
            <Zap className="w-4 h-4 text-yellow-500" />
            <span className="text-sm text-yellow-400 font-medium">AUTOMATED FIXES</span>
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
            Auto-Fix in Action
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Watch ViCode automatically create fix branches, commit secure code, and generate pull requests for security vulnerabilities and code issues
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="relative">
            <div className="absolute -inset-2 bg-gradient-to-r from-yellow-500/15 via-orange-500/15 to-red-500/15 rounded-xl blur-xl"></div>
            <div className="relative bg-gray-900/40 backdrop-blur-sm border border-gray-700/40 rounded-xl overflow-hidden">
              <img 
                src="/images/vicode3.jpg" 
                alt="ViCode Auto-Fix - Automated branch creation, secure code commits, and fix PR generation in action"
                className="w-full h-auto opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
            </div>
            
            {/* Feature highlights */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 bg-green-500/80 backdrop-blur-sm rounded-full px-2 py-1 text-xs text-white font-medium">
                <GitBranch className="w-2.5 h-2.5" />
                AUTO BRANCH
              </div>
              <div className="flex items-center gap-1.5 bg-blue-500/80 backdrop-blur-sm rounded-full px-2 py-1 text-xs text-white font-medium">
                <CheckCircle className="w-2.5 h-2.5" />
                SECURE COMMITS
              </div>
              <div className="flex items-center gap-1.5 bg-purple-500/80 backdrop-blur-sm rounded-full px-2 py-1 text-xs text-white font-medium">
                <Zap className="w-2.5 h-2.5" />
                AUTO PR GEN
              </div>
            </div>
          </div>
        </div>

        {/* Process Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-white">1</span>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Detect Issues</h3>
            <p className="text-gray-400">AI analyzes PR and identifies security vulnerabilities with risk score &lt; 80</p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-white">2</span>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Generate Fixes</h3>
            <p className="text-gray-400">Creates fix/vicode-ai-pr-123 branch with secure code patches and improvements</p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-white">3</span>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Create PR</h3>
            <p className="text-gray-400">Automatically opens fix pull request with detailed explanation and links back to original</p>
          </div>
        </div>
      </div>
    </section>
  );
}
