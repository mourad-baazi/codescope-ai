import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";

export default function Header() {
  const { user, loading } = useAuth();

  return (
    <header className="absolute top-0 left-0 right-0 z-50 bg-transparent">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/">
          <div className="flex items-center cursor-pointer group">
            <span className="text-white font-bold text-xl font-mono tracking-tight group-hover:text-primary transition-colors duration-200">
              CodeScopeAI
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <a href="#architecture" className="text-gray-500 hover:text-primary transition-colors text-xs font-mono uppercase tracking-widest" data-testid="link-architecture">
            Architecture
          </a>
          <a href="#tech-stack" className="text-gray-500 hover:text-primary transition-colors text-xs font-mono uppercase tracking-widest" data-testid="link-tech-stack">
            Stack
          </a>
          <a href="#features" className="text-gray-500 hover:text-primary transition-colors text-xs font-mono uppercase tracking-widest" data-testid="link-features">
            Features
          </a>
          <a href="#how-it-works" className="text-gray-500 hover:text-primary transition-colors text-xs font-mono uppercase tracking-widest" data-testid="link-how-it-works">
            Process
          </a>
        </nav>

        <div className="flex items-center gap-4">
          {loading ? (
            <div className="w-24 h-9 bg-white/5 rounded animate-pulse"></div>
          ) : user ? (
            <Link href="/dashboard">
              <Button 
                size="sm"
                className="bg-primary hover:bg-primary/80 text-black font-mono text-xs uppercase tracking-wider rounded-none border-b-2 border-primary/60 hover:border-primary transition-all duration-200"
                data-testid="button-dashboard"
              >
                Dashboard
              </Button>
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button 
                  size="sm"
                  variant="ghost"
                  className="text-gray-400 hover:text-white hover:bg-transparent font-mono text-xs uppercase tracking-wider rounded-none"
                  data-testid="button-login"
                >
                  Login
                </Button>
              </Link>
              <Link href="/signup">
                <Button 
                  size="sm"
                  className="bg-primary hover:bg-primary/80 text-black font-mono text-xs uppercase tracking-wider rounded-none border-b-2 border-primary/60 hover:border-primary transition-all duration-200"
                  data-testid="button-signup"
                >
                  Sign Up
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
