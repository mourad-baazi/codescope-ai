import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiGithub, SiGoogle } from "react-icons/si";
import { Link, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export default function SignUp() {
  const [, setLocation] = useLocation();
  const { signUp, session, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session && !authLoading) {
      setLocation('/dashboard');
    }
  }, [session, authLoading, setLocation]);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  if (authLoading) {
    return (
      <div className="relative min-h-screen bg-black text-white flex items-center justify-center overflow-hidden">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-mono text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await signUp(formData.email, formData.password, {
        first_name: formData.firstName,
        last_name: formData.lastName,
      });

      if (error) {
        console.error('Signup error:', error);
        throw error;
      }

      if (data?.session) {
        toast({
          title: "Success!",
          description: "Account created successfully.",
        });
        setTimeout(() => {
          setLocation('/dashboard');
        }, 100);
      } else {
        toast({
          title: "Account Created",
          description: "Check your email to confirm your account.",
        });
        setTimeout(() => {
          setLocation('/login');
        }, 2000);
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="relative min-h-screen bg-black text-white flex items-center justify-center overflow-hidden">
      <div className="relative z-10 w-full max-w-md px-6 py-12">
        <Link href="/">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-gray-500 hover:text-white transition-colors mb-6 cursor-pointer">
            ← Back to Home
          </span>
        </Link>
        <div className="bg-gray-950 border border-white/10 p-8">
          <Link href="/">
            <div className="flex items-center justify-center mb-8 cursor-pointer group">
              <span className="text-white font-bold text-2xl font-mono tracking-tight group-hover:text-primary transition-colors">CodeScopeAI</span>
            </div>
          </Link>

          <h1 className="text-2xl font-bold text-center mb-2">Create Account</h1>
          <p className="text-gray-500 text-sm text-center mb-8 font-mono">Get started with CodeScopeAI</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName" className="text-gray-400 text-xs font-mono uppercase tracking-wider">
                  First Name
                </Label>
                <Input
                  id="firstName"
                  name="firstName"
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={handleChange}
                  className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-primary focus:ring-primary rounded-none"
                  placeholder="John"
                />
              </div>
              <div>
                <Label htmlFor="lastName" className="text-gray-400 text-xs font-mono uppercase tracking-wider">
                  Last Name
                </Label>
                <Input
                  id="lastName"
                  name="lastName"
                  type="text"
                  required
                  value={formData.lastName}
                  onChange={handleChange}
                  className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-primary focus:ring-primary rounded-none"
                  placeholder="Doe"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="email" className="text-gray-400 text-xs font-mono uppercase tracking-wider">
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-primary focus:ring-primary rounded-none"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-gray-400 text-xs font-mono uppercase tracking-wider">
                Password
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-primary focus:ring-primary rounded-none"
                placeholder="••••••••"
              />
            </div>

            <div>
              <Label htmlFor="confirmPassword" className="text-gray-400 text-xs font-mono uppercase tracking-wider">
                Confirm Password
              </Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className="mt-1 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-primary focus:ring-primary rounded-none"
                placeholder="••••••••"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/80 text-black py-5 rounded-none font-mono text-sm uppercase tracking-wider font-semibold border-b-2 border-primary/60 hover:border-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-950 text-gray-600 font-mono text-xs">Or continue with</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <Button
                type="button"
                variant="outline"
                className="border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-none"
                disabled
              >
                <SiGoogle className="mr-2 h-4 w-4" />
                Google
              </Button>
              <Button
                type="button"
                variant="outline"
                className="border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-none"
                disabled
              >
                <SiGithub className="mr-2 h-4 w-4" />
                GitHub
              </Button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:text-primary/80 font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
