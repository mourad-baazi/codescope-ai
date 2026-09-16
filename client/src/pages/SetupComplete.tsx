import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  CheckCircle, 
  Github, 
  Zap, 
  ArrowRight, 
  Loader2,
  AlertCircle,
  Rocket,
  Code,
  GitPullRequest,
  Shield,
  BookOpen,
  MessageCircle,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function SetupComplete() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [isCompleting, setIsCompleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [setupData, setSetupData] = useState<{
    repositories_count: number;
    installation: any;
  } | null>(null);

  useEffect(() => {
    if (user) {
      fetchSetupStatus();
    }
  }, [user]);

  const fetchSetupStatus = async () => {
    try {
      const response = await fetch(`/api/github/status?user_id=${user?.id}`);
      if (response.ok) {
        const data = await response.json();
        setSetupData({
          repositories_count: data.repositories_count,
          installation: data.installation
        });
      }
    } catch (error) {
      console.error('Error fetching setup status:', error);
    }
  };

  const handleGoToDashboard = async () => {
    setIsCompleting(true);
    setError(null);

    try {
      // Mark setup as complete
      const response = await fetch('/api/github/setup/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user?.id
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to complete setup');
      }

      // Redirect to dashboard
      setLocation('/dashboard');
    } catch (error) {
      console.error('Error completing setup:', error);
      setError('Failed to complete setup. Please try again.');
    } finally {
      setIsCompleting(false);
    }
  };

  const statusItems = [
    {
      icon: <Github className="h-5 w-5 text-blue-500" />,
      label: "GitHub Connected",
      status: "Active"
    },
    {
      icon: <Code className="h-5 w-5 text-blue-500" />,
      label: "Repositories Selected",
      status: `${setupData?.repositories_count || 0} repos`
    },
    {
      icon: <Zap className="h-5 w-5 text-blue-500" />,
      label: "Webhooks Configured",
      status: "Ready"
    }
  ];

  const nextSteps = [
    {
      step: 1,
      icon: <GitPullRequest className="h-5 w-5" />,
      title: "Create PR",
      description: "Push code changes to monitored repositories"
    },
    {
      step: 2,
      icon: <Zap className="h-5 w-5" />,
      title: "AI Analysis",
      description: "Automatic security & quality analysis triggers"
    },
    {
      step: 3,
      icon: <Shield className="h-5 w-5" />,
      title: "Review Results",
      description: "Get actionable feedback & auto-fix suggestions"
    }
  ];

  const quickLinks = [
    {
      icon: <BookOpen className="h-4 w-4" />,
      label: "API Docs",
      href: "https://docs.vicode.app"
    },
    {
      icon: <Github className="h-4 w-4" />,
      label: "Examples",
      href: "https://github.com/vicode/examples"
    },
    {
      icon: <MessageCircle className="h-4 w-4" />,
      label: "Support",
      href: "mailto:support@vicode.app"
    }
  ];

  return (
    <div className="min-h-screen bg-black text-white font-inter">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {error && (
          <Alert variant="destructive" className="mb-6 bg-red-900 border-red-700 text-red-200">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Success Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6 relative">
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-4 shadow-lg mr-4 animate-pulse">
              <CheckCircle className="h-12 w-12 text-white" />
            </div>
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-4 shadow-lg animate-bounce">
              <Rocket className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight mb-4">
            Setup Complete
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            ViCode is now monitoring your repositories. 
            Your next PR will trigger automatic AI analysis.
          </p>
        </div>

        {/* Integration Status */}
        <Card className="bg-gray-900 border-gray-700 mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Github className="mr-2 h-6 w-6 text-blue-500" />
              Integration Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {statusItems.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-700">
                  <div className="flex items-center space-x-3">
                    <div className="animate-pulse">{item.icon}</div>
                    <span className="text-gray-300 font-medium">{item.label}</span>
                  </div>
                  <span className="text-green-400 font-medium text-sm">{item.status}</span>
                </div>
              ))}
              
              {setupData?.installation && (
                <div className="flex items-center space-x-3 p-4 bg-blue-900/20 rounded-lg border border-blue-700">
                  <Github className="h-5 w-5 text-blue-400" />
                  <div>
                    <p className="text-white font-medium">{setupData.installation.account_login}</p>
                    <p className="text-gray-400 text-sm">{setupData.installation.account_type}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Next Steps */}
        <Card className="bg-gray-900 border-gray-700 mb-8">
          <CardHeader>
            <CardTitle className="text-white">Next Steps</CardTitle>
            <CardDescription className="text-gray-400">
              How to trigger your first AI code review
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              {nextSteps.map((step, index) => (
                <div key={index} className="text-center">
                  <div className="bg-blue-500 text-white rounded-full w-12 h-12 flex items-center justify-center text-xl font-bold mx-auto mb-4 animate-pulse">
                    {step.step}
                  </div>
                  <div className="mb-3 flex justify-center text-blue-400">
                    {step.icon}
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-white">
                    {step.title}
                  </h3>
                  <p className="text-gray-400 text-sm">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action Section */}
        <div className="text-center mb-8">
          <Button
            onClick={handleGoToDashboard}
            disabled={isCompleting}
            size="lg"
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 mb-6"
          >
            {isCompleting ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Finalizing...
              </>
            ) : (
              <>
                Access Dashboard
                <ArrowRight className="ml-2 h-5 w-5" />
              </>
            )}
          </Button>

          <div className="flex items-center justify-center space-x-8">
            {quickLinks.map((link, index) => (
              <a 
                key={index}
                href={link.href} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center space-x-2 text-gray-400 hover:text-blue-400 transition-colors"
              >
                {link.icon}
                <span className="text-sm">{link.label}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        </div>

        {/* Developer Note */}
        <Card className="bg-gradient-to-r from-blue-900/50 to-purple-900/50 border-blue-700">
          <CardContent className="p-6">
            <div className="flex items-start space-x-3">
              <Code className="h-6 w-6 text-blue-400 flex-shrink-0 mt-0.5 animate-pulse" />
              <div>
                <h4 className="font-semibold text-white mb-2">
                  Developer Tip
                </h4>
                <p className="text-sm text-gray-300">
                  Best results with substantial code changes. Security analysis, auto-fixes, 
                  and quality improvements work optimally on meaningful PRs with logic changes.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
