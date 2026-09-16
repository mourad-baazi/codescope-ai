import { useLocation, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { SiGithub } from 'react-icons/si';
import { LogOut, Home } from 'lucide-react';

export default function Welcome() {
  const [, setLocation] = useLocation();
  const { signOut } = useAuth();

  const handleGetStarted = () => {
    setLocation('/onboarding/connect-github');
  };

  const handleLogout = async () => {
    try {
      await signOut();
      setLocation('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const steps = [
    {
      number: "01",
      title: "Connect GitHub",
      description: "Link your GitHub account to CodeScopeAI via OAuth and install the GitHub App on your repos.",
    },
    {
      number: "02",
      title: "Select Repos",
      description: "Choose which repositories to monitor. Webhooks are configured automatically.",
    },
    {
      number: "03",
      title: "Get AI Reviews",
      description: "Every PR triggers Claude analysis. Results posted as comments. Auto-fix PRs for critical issues.",
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="relative z-10">
        {/* Navbar */}
        <nav className="flex items-center justify-between max-w-7xl mx-auto px-6 py-6 border-b border-white/10">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer group">
              <span className="text-white font-bold text-2xl font-mono tracking-tight group-hover:text-primary transition-colors">CodeScopeAI</span>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <span className="text-gray-400 hover:text-white font-mono text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer py-1 px-3 border border-white/10 hover:border-white/30 transition-all">
                Dashboard
              </span>
            </Link>
            <Link href="/">
              <span className="text-gray-400 hover:text-white font-mono text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer py-1 px-3 border border-white/10 hover:border-white/30 transition-all">
                <Home className="h-3.5 w-3.5 text-primary" />
                Home Page
              </span>
            </Link>

            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-none font-mono text-xs uppercase tracking-wider"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </nav>

        {/* Main Content */}
        <div className="max-w-5xl mx-auto px-6 py-20">
          {/* Welcome Header */}
          <div className="mb-16">
            <p className="text-xs font-mono uppercase tracking-widest text-primary mb-4">Welcome</p>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Get Started in 3 Steps
            </h2>
            <p className="text-lg text-gray-400 leading-relaxed max-w-2xl">
              Set up your AI code review pipeline. Connect GitHub, select repositories, start getting reviews on every pull request.
            </p>
          </div>

          {/* Steps — Vertical timeline */}
          <div className="max-w-3xl mb-16">
            {steps.map((step, index) => (
              <div
                key={index}
                className="relative flex gap-6 pb-10 last:pb-0"
              >
                <div className="flex flex-col items-center flex-shrink-0">
                  <div className="w-10 h-10 border border-primary/40 flex items-center justify-center">
                    <span className="text-xs font-mono font-bold text-primary">{step.number}</span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="w-px flex-1 bg-white/10 mt-2"></div>
                  )}
                </div>

                <div className="flex-1 min-w-0 pt-1">
                  <h3 className="text-xl font-bold text-white mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-500">{step.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* CTA Section */}
          <div className="border border-white/10 p-10">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div>
                <h3 className="text-2xl font-bold text-white mb-3">
                  Ready to start?
                </h3>
                <p className="text-gray-500 max-w-lg">
                  Connect your GitHub account and get automated AI code reviews on every pull request. No configuration needed beyond repo selection.
                </p>
              </div>
              
              <Button
                onClick={handleGetStarted}
                size="lg"
                className="bg-primary hover:bg-primary/80 text-black px-8 py-6 rounded-none font-mono text-sm uppercase tracking-wider font-semibold border-b-4 border-primary/60 hover:border-primary whitespace-nowrap transition-all"
              >
                <SiGithub className="mr-2 h-5 w-5" />
                Connect GitHub
              </Button>
            </div>
          </div>

          {/* Footer Info */}
          <div className="mt-8">
            <p className="text-xs text-gray-700 font-mono">
              Free to start. No credit card required.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
