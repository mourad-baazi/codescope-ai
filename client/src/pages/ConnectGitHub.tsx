import { useState, useEffect } from 'react';
import { useLocation, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Github, Loader2, AlertCircle, ArrowLeft, Home } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function ConnectGitHub() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      checkGitHubStatus();
    }
  }, [user]);

  const checkGitHubStatus = async () => {
    try {
      const response = await fetch(`/api/github/status?user_id=${user?.id}`);
      if (response.ok) {
        const data = await response.json();
        if (data.github_connected) {
          setLocation('/onboarding/select-repos');
        }
      }
    } catch (error) {
      console.error('Error checking GitHub status:', error);
    }
  };

  const handleConnectGitHub = async () => {
    if (!user) {
      setError('Please log in to continue');
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const response = await fetch(`/api/github/auth-url?user_id=${user.id}`);
      const text = await response.text();
      let data: any = {};
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server returned non-JSON response (${response.status}): ${text.substring(0, 100)}`);
      }
      
      if (!response.ok) {
        throw new Error(data.details || data.error || 'Failed to get GitHub authorization URL');
      }

      window.location.href = data.auth_url;
    } catch (error: any) {
      console.error('Error connecting to GitHub:', error);
      setError(error.message || 'Failed to connect to GitHub. Please try again.');
      setIsConnecting(false);
    }
  };

  const permissions = [
    { title: "Repository Access", description: "Read access to your code for analysis and review" },
    { title: "Pull Request Events", description: "Receive notifications when pull requests are created or updated" },
    { title: "Webhook Management", description: "Set up webhooks for real-time integration" },
  ];

  const securityFeatures = [
    "Your code is never stored permanently",
    "All data is encrypted in transit and at rest",
    "You can revoke access at any time",
    "We only access repositories you explicitly select",
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="relative z-10">
        {/* Navbar */}
        <nav className="flex items-center justify-between max-w-7xl mx-auto px-6 py-6 border-b border-white/10">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setLocation('/dashboard')}
              className="flex items-center gap-2 text-gray-500 hover:text-white transition-colors font-mono text-sm cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 text-primary" />
              <span>← Back to Dashboard</span>
            </button>
            <Link href="/">
              <span className="text-white font-bold text-xl font-mono tracking-tight cursor-pointer hover:text-primary transition-colors">CodeScopeAI</span>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/">
              <span className="text-gray-400 hover:text-white font-mono text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer py-1 px-3 border border-white/10 hover:border-white/30 transition-all">
                <Home className="h-3.5 w-3.5 text-primary" />
                Home Page
              </span>
            </Link>
            <span className="text-xs text-gray-600 font-mono">Step 1 of 3</span>
          </div>
        </nav>

        {/* Main Content */}
        <div className="max-w-5xl mx-auto px-6 py-16">
          {/* Header */}
          <div className="mb-12">
            <p className="text-xs font-mono uppercase tracking-widest text-primary mb-4">GitHub Integration</p>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Connect GitHub
            </h1>
            <p className="text-lg text-gray-400 max-w-2xl">
              Authorize CodeScopeAI to access your repositories and start getting AI-powered code reviews on every pull request.
            </p>
          </div>

          {/* Content Grid */}
          <div className="grid lg:grid-cols-3 gap-8 mb-16">
            {/* Left Column - Connection Card */}
            <div className="lg:col-span-2">
              <div className="border border-white/10 p-8">
                <div className="space-y-8">
                  {/* GitHub Connection Visual */}
                  <div className="flex items-center justify-center gap-4 mb-8">
                    <div className="w-14 h-14 bg-white/5 border border-white/10 flex items-center justify-center">
                      <Github className="h-7 w-7 text-white" />
                    </div>
                    <span className="text-gray-600 font-mono">→</span>
                    <div className="w-14 h-14 bg-primary/10 border border-primary/30 flex items-center justify-center">
                      <span className="text-primary font-mono font-bold text-sm">AI</span>
                    </div>
                  </div>

                  {/* Error Alert */}
                  {error && (
                    <Alert className="bg-red-500/10 border-red-500/30 rounded-none">
                      <AlertCircle className="h-4 w-4 text-red-400" />
                      <AlertDescription className="text-red-300">{error}</AlertDescription>
                    </Alert>
                  )}

                  {/* Permissions Section */}
                  <div>
                    <h3 className="text-sm font-semibold mb-4 text-white font-mono uppercase tracking-wider">What CodeScopeAI Will Access</h3>
                    <div className="space-y-0">
                      {permissions.map((permission, index) => (
                        <div key={index} className="flex items-start gap-4 p-4 border border-white/5 border-b-0 last:border-b hover:bg-white/[0.02] transition-colors">
                          <span className="text-xs font-mono text-primary mt-0.5">{String(index + 1).padStart(2, '0')}</span>
                          <div className="flex-1">
                            <h4 className="font-semibold text-white text-sm mb-1">{permission.title}</h4>
                            <p className="text-xs text-gray-500">{permission.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Connect Button */}
                  <Button 
                    onClick={handleConnectGitHub}
                    disabled={isConnecting}
                    size="lg" 
                    className="w-full bg-primary hover:bg-primary/80 text-black py-6 rounded-none font-mono text-sm uppercase tracking-wider font-semibold border-b-4 border-primary/60 hover:border-primary transition-all"
                  >
                    {isConnecting ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      <>
                        <Github className="mr-2 h-5 w-5" />
                        Connect GitHub Account
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-center text-gray-600 font-mono">
                    You'll be redirected to GitHub to authorize the CodeScopeAI app.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column - Security Info */}
            <div className="space-y-6">
              <div className="border border-white/10 p-6">
                <h3 className="font-semibold text-white mb-4 font-mono text-sm uppercase tracking-wider">Security</h3>
                <ul className="space-y-3">
                  {securityFeatures.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <span className="text-primary font-mono text-xs mt-0.5">&#8250;</span>
                      <span className="text-gray-400">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border border-white/10 p-6">
                <h3 className="font-semibold text-white mb-4 font-mono text-sm uppercase tracking-wider">Why Connect?</h3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2 text-sm">
                    <span className="text-primary font-mono text-xs mt-0.5">&#8250;</span>
                    <span className="text-gray-400">Automated AI reviews on every PR</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <span className="text-primary font-mono text-xs mt-0.5">&#8250;</span>
                    <span className="text-gray-400">Detect security vulnerabilities</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <span className="text-primary font-mono text-xs mt-0.5">&#8250;</span>
                    <span className="text-gray-400">Auto-fix PRs for critical issues</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
