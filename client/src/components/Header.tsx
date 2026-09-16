import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import DatabaseStatus from "@/components/DatabaseStatus";

export default function Header() {
  const { user, loading } = useAuth();

  return (
    <header className="absolute top-0 left-0 right-0 z-50 bg-transparent">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/">
          <div className="flex items-center cursor-pointer hover:opacity-80 transition-opacity">
            <span className="text-white font-bold text-2xl bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent tracking-tight">CodeScopeAI</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <a href="#architecture" className="text-gray-400 hover:text-white transition-colors text-sm" data-testid="link-architecture">
            Architecture
          </a>
          <a href="#tech-stack" className="text-gray-400 hover:text-white transition-colors text-sm" data-testid="link-tech-stack">
            Tech Stack
          </a>
          <a href="#features" className="text-gray-400 hover:text-white transition-colors text-sm" data-testid="link-features">
            Features
          </a>
          <a href="#how-it-works" className="text-gray-400 hover:text-white transition-colors text-sm" data-testid="link-how-it-works">
            How It Works
          </a>
        </nav>

        <div className="flex items-center gap-4">
          <DatabaseStatus />

          {loading ? (
            <div className="w-24 h-9 bg-white/5 rounded-md animate-pulse"></div>
          ) : user ? (
            <Link href="/dashboard">
              <Button 
                size="sm"
                className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30"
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
                  className="text-white hover:text-white hover:bg-white/10"
                  data-testid="button-login"
                >
                  Login
                </Button>
              </Link>
              <Link href="/signup">
                <Button 
                  size="sm"
                  className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30"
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
