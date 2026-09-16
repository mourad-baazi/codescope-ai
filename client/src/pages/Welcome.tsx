import React from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Github, LogOut, ArrowRight, GitBranch, Zap, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function Welcome() {
  const [, setLocation] = useLocation();
  const { signOut } = useAuth();

  const handleGetStarted = () => {
    setLocation('/onboarding/connect-github');
  };

  const handleLogoClick = () => {
    setLocation('/dashboard');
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
      number: 1,
      title: "Connect GitHub",
      description: "Link your GitHub account to ViCode",
      icon: Github,
      color: "from-blue-500 to-blue-600",
      iconColor: "text-blue-400"
    },
    {
      number: 2,
      title: "Select Repos",
      description: "Choose repositories to monitor for PRs",
      icon: GitBranch,
      color: "from-purple-500 to-purple-600",
      iconColor: "text-purple-400"
    },
    {
      number: 3,
      title: "Get AI Reviews",
      description: "Receive automated code analysis on every PR",
      icon: Zap,
      color: "from-pink-500 to-pink-600",
      iconColor: "text-pink-400"
    }
  ];

  return (
    <div className="min-h-screen bg-black text-white font-inter">
      <div className="absolute inset-0 grid-background opacity-30"></div>
      <div className="absolute top-1/4 right-1/3 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
      
      <div className="relative z-10">
        {/* Navbar */}
        <nav className="flex items-center justify-between max-w-7xl mx-auto px-6 py-6">
          {/* Logo - Clickable */}
          <button
            onClick={handleLogoClick}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer group"
          >
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center group-hover:shadow-lg group-hover:shadow-blue-500/50 transition-shadow">
              <span className="text-white font-bold text-lg">&lt;/&gt;</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">ViCode</h1>
              <p className="text-xs text-gray-400">AI Code Review</p>
            </div>
          </button>

          {/* Logout Button */}
          <Button
            onClick={handleLogout}
            variant="outline"
            size="sm"
            className="bg-white/5 border border-white/10 hover:bg-white/10 text-white"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </nav>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto px-6 py-20">
          {/* Welcome Header */}
          <div className="mb-20 animate-fade-in-up">
            <div className="max-w-3xl">
              <p className="text-sm text-gray-400 uppercase tracking-widest mb-4">Welcome to ViCode</p>
              <h2 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Get Started in 3 Steps
              </h2>
              <p className="text-xl text-gray-300 leading-relaxed">
                Set up your AI code review in minutes. Connect your GitHub, select your repositories, and start getting intelligent code reviews on every pull request.
              </p>
            </div>
          </div>

          {/* Steps Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-20">
            {steps.map((step, index) => {
              const IconComponent = step.icon;
              return (
                <div
                  key={index}
                  className="group relative animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Card Background */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl border border-white/10 group-hover:border-white/20 transition-all"></div>
                  
                  {/* Card Content */}
                  <div className="relative p-8 flex flex-col h-full">
                    {/* Step Number */}
                    <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-r ${step.color} mb-6 shadow-lg group-hover:shadow-xl group-hover:shadow-blue-500/30 transition-all`}>
                      <span className="text-white font-bold text-xl">{step.number}</span>
                    </div>

                    {/* Icon */}
                    <div className="mb-6">
                      <IconComponent className={`w-8 h-8 ${step.iconColor}`} />
                    </div>

                    {/* Title */}
                    <h3 className="text-2xl font-bold text-white mb-3">
                      {step.title}
                    </h3>

                    {/* Description */}
                    <p className="text-gray-400 leading-relaxed flex-1">
                      {step.description}
                    </p>

                    {/* Arrow */}
                    <div className="flex items-center gap-2 mt-6 text-sm text-gray-400 group-hover:text-white transition-colors">
                      <span>Learn more</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* CTA Section */}
          <div className="relative bg-gradient-to-r from-white/5 to-white/0 border border-white/10 rounded-3xl p-12 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5"></div>
            
            <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
              <div>
                <h3 className="text-3xl font-bold text-white mb-3">
                  Ready to Review Code Like Never Before?
                </h3>
                <p className="text-gray-400 text-lg max-w-xl">
                  Connect your GitHub account now and get started with AI-powered code reviews. No credit card required.
                </p>
                <div className="flex items-center gap-6 mt-6">
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Shield className="w-4 h-4 text-green-400" />
                    <span>Enterprise Security</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Zap className="w-4 h-4 text-yellow-400" />
                    <span>Lightning Fast</span>
                  </div>
                </div>
              </div>
              
              <Button
                onClick={handleGetStarted}
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-6 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:shadow-blue-500/50 transition-all whitespace-nowrap"
              >
                <Github className="mr-2 h-5 w-5" />
                Connect GitHub
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Footer Info */}
          <div className="text-center mt-16">
            <p className="text-sm text-gray-500">
              Free to start • No credit card required • 24/7 support
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
