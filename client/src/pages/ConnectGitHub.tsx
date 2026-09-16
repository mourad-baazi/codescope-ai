import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Github, ArrowRight, Shield, Key, Zap, AlertCircle, Loader2, Lock, CheckCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function ConnectGitHub() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if user is already connected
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
          // User already connected, redirect to next step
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
      // Get GitHub App installation URL
      const response = await fetch(`/api/github/auth-url?user_id=${user.id}`);
      
      if (!response.ok) {
        throw new Error('Failed to get GitHub authorization URL');
      }

      const data = await response.json();
      
      // Redirect to GitHub App installation page
      window.location.href = data.auth_url;
    } catch (error) {
      console.error('Error connecting to GitHub:', error);
      setError('Failed to connect to GitHub. Please try again.');
      setIsConnecting(false);
    }
  };

  const permissions = [
    {
      icon: <Key className="h-5 w-5 text-blue-400" />,
      title: "Repository Access",
      description: "Read access to your code for analysis and review"
    },
    {
      icon: <Zap className="h-5 w-5 text-yellow-400" />,
      title: "Pull Request Events",
      description: "Receive notifications when pull requests are created or updated"
    },
    {
      icon: <Shield className="h-5 w-5 text-purple-400" />,
      title: "Webhook Management",
      description: "Set up webhooks for real-time integration"
    }
  ];

  const securityFeatures = [
    "Your code is never stored permanently",
    "All data is encrypted in transit and at rest",
    "You can revoke access at any time",
    "We only access repositories you explicitly select"
  ];

  const nextSteps = [
    {
      number: 1,
      title: "GitHub Authorization",
      description: "You'll be redirected to GitHub to install the ViCode app"
    },
    {
      number: 2,
      title: "Repository Selection",
      description: "Choose which repositories you want to monitor"
    },
    {
      number: 3,
      title: "Start Reviewing",
      description: "Create pull requests and get instant AI reviews"
    }
  ];

  return (
    <div className="min-h-screen bg-black text-white font-inter">
      <div className="absolute inset-0 grid-background opacity-30"></div>
      <div className="absolute top-1/4 right-1/3 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
      
      <div className="relative z-10">
        {/* Navbar */}
        <nav className="flex items-center justify-between max-w-7xl mx-auto px-6 py-6">
          <button
            onClick={() => setLocation('/onboarding/welcome')}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="text-sm">Back</span>
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-sm">&lt;/&gt;</span>
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">ViCode</span>
          </div>

          <div className="text-sm text-gray-400">Step 1 of 3</div>
        </nav>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto px-6 py-16">
          {/* Header */}
          <div className="mb-16 animate-fade-in-up">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Connect GitHub
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl">
              Authorize ViCode to access your repositories and start getting AI-powered code reviews instantly on every pull request.
            </p>
          </div>

          {/* Content Grid */}
          <div className="grid lg:grid-cols-3 gap-8 mb-16">
            {/* Left Column - Connection Card */}
            <div className="lg:col-span-2">
              <div className="relative bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-3xl p-12 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5"></div>
                
                <div className="relative space-y-8">
                  {/* GitHub Logo Connection */}
                  <div className="flex items-center justify-center gap-4 mb-8">
                    <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20">
                      <Github className="h-8 w-8 text-white" />
                    </div>
                    <ArrowRight className="h-6 w-6 text-gray-500" />
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/50">
                      <Zap className="h-8 w-8 text-white" />
                    </div>
                  </div>

                  {/* Error Alert */}
                  {error && (
                    <Alert className="bg-red-500/10 border-red-500/30">
                      <AlertCircle className="h-4 w-4 text-red-400" />
                      <AlertDescription className="text-red-300">{error}</AlertDescription>
                    </Alert>
                  )}

                  {/* Permissions Section */}
                  <div>
                    <h3 className="text-lg font-semibold mb-6 text-white">What ViCode Will Access</h3>
                    <div className="space-y-4">
                      {permissions.map((permission, index) => (
                        <div key={index} className="flex items-start gap-4 p-4 bg-white/5 rounded-xl border border-white/10 hover:border-white/20 transition-all group">
                          <div className="mt-1 p-2 bg-white/10 rounded-lg group-hover:bg-white/20 transition-colors">
                            {permission.icon}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-white mb-1">
                              {permission.title}
                            </h4>
                            <p className="text-sm text-gray-400">
                              {permission.description}
                            </p>
                          </div>
                          <CheckCircle className="h-5 w-5 text-green-400 flex-shrink-0 mt-1" />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Connect Button */}
                  <Button 
                    onClick={handleConnectGitHub}
                    disabled={isConnecting}
                    size="lg" 
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-6 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:shadow-blue-500/50 transition-all"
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
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-center text-gray-500">
                    You'll be redirected to GitHub to authorize the ViCode app. You'll return here after approval.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column - Info Cards */}
            <div className="space-y-6">
              {/* Security Card */}
              <div className="relative bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-2xl p-6 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-transparent"></div>
                
                <div className="relative">
                  <div className="flex items-center gap-2 mb-4">
                    <Lock className="h-5 w-5 text-green-400" />
                    <h3 className="font-semibold text-white">Security & Privacy</h3>
                  </div>
                  <ul className="space-y-3">
                    {securityFeatures.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <div className="w-1.5 h-1.5 bg-green-400 rounded-full mt-2 flex-shrink-0" />
                        <span className="text-gray-300">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Why Connect Card */}
              <div className="relative bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-2xl p-6 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-transparent"></div>
                
                <div className="relative">
                  <h3 className="font-semibold text-white mb-4">Why Connect?</h3>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-2 text-sm">
                      <Zap className="h-4 w-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-300">Instant AI reviews on every PR</span>
                    </li>
                    <li className="flex items-start gap-2 text-sm">
                      <Shield className="h-4 w-4 text-blue-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-300">Detect security vulnerabilities</span>
                    </li>
                    <li className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-300">Improve code quality</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-white mb-8">What Happens Next</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {nextSteps.map((step, index) => (
                <div key={index} className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl border border-white/10 group-hover:border-white/20 transition-all"></div>
                  
                  <div className="relative p-6">
                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r ${
                      index === 0 ? 'from-blue-500 to-blue-600' :
                      index === 1 ? 'from-purple-500 to-purple-600' :
                      'from-pink-500 to-pink-600'
                    } mb-4 shadow-lg`}>
                      <span className="text-white font-bold">{step.number}</span>
                    </div>

                    <h3 className="text-lg font-semibold text-white mb-2">
                      {step.title}
                    </h3>
                    <p className="text-gray-400 text-sm">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Support Section */}
          <div className="text-center">
            <div className="relative bg-gradient-to-r from-white/5 to-white/0 border border-white/10 rounded-2xl p-8 inline-block">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-transparent rounded-2xl"></div>
              
              <div className="relative">
                <p className="text-gray-300 mb-4">
                  Having trouble? Our support team is here to help.
                </p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="border-white/10 bg-white/5 hover:bg-white/10 text-white"
                >
                  Contact Support
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
