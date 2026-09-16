import { useState, useEffect } from 'react';
import { useLocation, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Github, 
  Loader2,
  AlertCircle,
  Home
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

      setLocation('/dashboard');
    } catch (error) {
      console.error('Error completing setup:', error);
      setError('Failed to complete setup. Please try again.');
    } finally {
      setIsCompleting(false);
    }
  };

  const statusItems = [
    { label: "GitHub Connected", status: "Active" },
    { label: "Repositories Selected", status: `${setupData?.repositories_count || 0} repos` },
    { label: "Webhooks Configured", status: "Ready" },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navbar */}
      <nav className="border-b border-white/10 bg-black">
        <div className="container mx-auto px-6 py-4 max-w-3xl flex items-center justify-between">
          <Link href="/">
            <span className="text-white font-bold text-xl font-mono tracking-tight cursor-pointer hover:text-primary transition-colors">CodeScopeAI</span>
          </Link>
          <Link href="/">
            <span className="text-gray-400 hover:text-white font-mono text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer py-1 px-3 border border-white/10 hover:border-white/30 transition-all">
              <Home className="h-3.5 w-3.5 text-primary" />
              Home Page
            </span>
          </Link>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-12">
        {error && (
          <Alert variant="destructive" className="mb-6 bg-red-500/10 border-red-500/30 rounded-none">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Success Header */}
        <div className="mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-emerald-400 mb-4">Complete</p>
          <h1 className="text-4xl font-bold text-white tracking-tight mb-4">
            Setup Complete
          </h1>
          <p className="text-gray-400 max-w-xl">
            CodeScopeAI is now monitoring your repositories. Your next PR will trigger automatic AI analysis.
          </p>
        </div>

        {/* Integration Status */}
        <div className="border border-white/10 mb-8">
          <div className="px-6 py-4 border-b border-white/10">
            <h2 className="text-sm font-semibold text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <Github className="h-4 w-4 text-primary" />
              Integration Status
            </h2>
          </div>
          <div>
            {statusItems.map((item, index) => (
              <div key={index} className="flex items-center justify-between px-6 py-4 border-b border-white/5 last:border-b-0">
                <span className="text-gray-400 text-sm">{item.label}</span>
                <span className="text-emerald-400 font-mono text-sm">{item.status}</span>
              </div>
            ))}
            
            {setupData?.installation && (
              <div className="px-6 py-4 border-t border-white/10 bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <Github className="h-4 w-4 text-gray-600" />
                  <span className="text-white text-sm font-semibold">{setupData.installation.account_login}</span>
                  <span className="text-gray-600 text-xs font-mono">{setupData.installation.account_type}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Next Steps */}
        <div className="border border-white/10 mb-8">
          <div className="px-6 py-4 border-b border-white/10">
            <h2 className="text-sm font-semibold text-white font-mono uppercase tracking-wider">What Happens Next</h2>
          </div>
          <div>
            {["Create a PR in a monitored repository", "Claude AI automatically analyzes the diff", "Review posted as a comment with risk score and auto-fix PR"].map((step, index) => (
              <div key={index} className="flex items-start gap-4 px-6 py-4 border-b border-white/5 last:border-b-0">
                <span className="text-xs font-mono text-primary font-bold w-6 flex-shrink-0">{String(index + 1).padStart(2, '0')}</span>
                <span className="text-sm text-gray-400">{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Section */}
        <div className="text-center mb-8">
          <Button
            onClick={handleGoToDashboard}
            disabled={isCompleting}
            size="lg"
            className="bg-primary hover:bg-primary/80 text-black px-8 rounded-none font-mono text-sm uppercase tracking-wider font-semibold border-b-4 border-primary/60 hover:border-primary transition-all mb-6"
          >
            {isCompleting ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Finalizing...
              </>
            ) : (
              'Access Dashboard &#8594;'
            )}
          </Button>
        </div>

        {/* Developer Note */}
        <div className="border-l-2 border-primary/40 pl-4 py-2">
          <h4 className="font-semibold text-white text-sm mb-1 font-mono">Developer Tip</h4>
          <p className="text-xs text-gray-500">
            Best results with substantial code changes. Security analysis, auto-fixes, 
            and quality improvements work optimally on meaningful PRs with logic changes.
          </p>
        </div>
      </div>
    </div>
  );
}
