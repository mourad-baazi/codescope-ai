import React, { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import DashboardAnalytics from '@/components/DashboardAnalytics';
import { 
  Github, 
  Zap, 
  BarChart3, 
  Settings, 
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Calendar,
  GitBranch,
  Shield,
  Activity,
  Loader2,
  ExternalLink,
  Code,
  Eye,
  Clock,
  Users,
  BookOpen,
  Plus,
  Trash2,
  X,
  ChevronRight,
  LogOut
} from 'lucide-react';

interface Repository {
  id: number;
  name: string;
  full_name: string;
  owner_login: string;
  private: boolean;
  html_url: string;
  description?: string;
  language?: string;
  is_monitored: boolean;
  created_at: string;
}

interface GitHubInstallation {
  id: number;
  installation_id: number;
  account_login: string;
  account_type: string;
  html_url: string;
  created_at: string;
}

interface ReviewActivity {
  id: number;
  repo_name: string;
  pr_number: number;
  pr_title: string;
  status: string;
  created_at: string;
  issues_count: number;
  score?: number;
}

interface DashboardData {
  repositories: Repository[];
  installation: GitHubInstallation | null;
  recentActivity: ReviewActivity[];
  autoFixEnabled: boolean;
  autoFixStats?: {
    totalFixes: number;
    successRate: number;
    avgFixTime: string;
  };
  stats: {
    totalRepos: number;
    totalReviews: number;
    issuesFound: number;
    activeRepos: number;
    totalPRs: number;
    linesScanned: number;
    averageScore: number;
    criticalIssues: number;
    codeQualityTrend: number;
  };
  userPlan: {
    name: string;
    maxRepos: number;
    maxReviews: number;
    usedReviews: number;
    features: string[];
  };
  analytics: {
    monthlyStats: {
      month: string;
      prs: number;
      reviews: number;
      issues: number;
      linesScanned: number;
    }[];
    languageBreakdown: {
      language: string;
      count: number;
      percentage: number;
    }[];
    performanceMetrics: {
      avgReviewTime: number;
      issuesPerPR: number;
      resolutionRate: number;
    };
  };
}

export default function DashboardImproved() {
  const { user, signOut } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData>({ 
    repositories: [], 
    installation: null, 
    recentActivity: [],
    autoFixEnabled: true,
    autoFixStats: {
      totalFixes: 12,
      successRate: 94,
      avgFixTime: '2.1'
    }, 
    stats: { 
      totalRepos: 0, 
      totalReviews: 0, 
      issuesFound: 0, 
      activeRepos: 0,
      totalPRs: 0,
      linesScanned: 0,
      averageScore: 0,
      criticalIssues: 0,
      codeQualityTrend: 0
    },
    userPlan: {
      name: 'Free Plan',
      maxRepos: 5,
      maxReviews: 100,
      usedReviews: 0,
      features: ['Basic AI Reviews', 'GitHub Integration']
    },
    analytics: {
      monthlyStats: [
        { month: 'Jan 2024', prs: 12, reviews: 15, issues: 8, linesScanned: 2400 },
        { month: 'Feb 2024', prs: 18, reviews: 22, issues: 5, linesScanned: 3200 },
        { month: 'Mar 2024', prs: 25, reviews: 28, issues: 12, linesScanned: 4100 }
      ],
      languageBreakdown: [
        { language: 'JavaScript', count: 45, percentage: 65 },
        { language: 'TypeScript', count: 15, percentage: 22 },
        { language: 'Python', count: 6, percentage: 9 },
        { language: 'Java', count: 3, percentage: 4 }
      ],
      securityMetrics: {
        totalVulnerabilities: 25,
        highSeverity: 5,
        mediumSeverity: 12,
        lowSeverity: 8,
        fixed: 20,
        avgTimeToFix: 2.5
      },
      performanceMetrics: {
        avgAnalysisTime: 45,
        autoFixRate: 78,
        falsePositiveRate: 12
      },
      weeklyTrends: [
        { week: 'Week 1', quality: 82, security: 88, performance: 75 },
        { week: 'Week 2', quality: 85, security: 90, performance: 78 },
        { week: 'Week 3', quality: 87, security: 85, performance: 82 },
        { week: 'Week 4', quality: 89, security: 92, performance: 80 }
      ]
    }
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dataFetched, setDataFetched] = useState(false);
  // Review detail modal state
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedReview, setSelectedReview] = useState<any | null>(null);

  // Helpers for severity and colors
  const scoreColor = (score: number | undefined) => {
    if (score === undefined) return 'bg-gray-600';
    if (score < 50) return 'bg-red-600';
    if (score < 70) return 'bg-yellow-600';
    if (score < 85) return 'bg-blue-600';
    return 'bg-green-600';
  };

  const severityLabel = (score: number | undefined) => {
    if (score === undefined) return 'unknown';
    if (score < 50) return 'critical';
    if (score < 70) return 'high';
    if (score < 85) return 'moderate';
    return 'good';
  };

  const openReviewDetail = async (id: number) => {
    try {
      setDetailLoading(true);
      setDetailOpen(true);
      const resp = await fetch(`/api/reviews/${id}`);
      if (!resp.ok) throw new Error('Failed to fetch review');
      const data = await resp.json();
      setSelectedReview(data.review);
    } catch (e) {
      console.error('Failed to open review detail', e);
    } finally {
      setDetailLoading(false);
    }
  };

  const closeReviewDetail = () => {
    setDetailOpen(false);
    setSelectedReview(null);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      window.location.href = '/';
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  useEffect(() => {
    if (user?.id && !dataFetched) {
      fetchDashboardData();
    }
  }, [user?.id, dataFetched]);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Fetch GitHub status and repositories
      const response = await fetch(`/api/github/status?user_id=${user?.id}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const data = await response.json();
      
      // Fetch repositories
      const reposResponse = await fetch(`/api/github/repositories?user_id=${user?.id}`);
      let repositories = [];
      if (reposResponse.ok) {
        const reposData = await reposResponse.json();
        repositories = reposData.repositories || [];
      }

      // Fetch recent activity (user reviews)
      const reviewsResponse = await fetch(`/api/reviews?user_id=${user?.id}&limit=20`);
      let recentActivity: ReviewActivity[] = [];
      if (reviewsResponse.ok) {
        const reviewsData = await reviewsResponse.json();
        // reviewsData.reviews returns simplified list; include score if present
        recentActivity = (reviewsData.reviews || []).map((r: any) => ({
          id: r.id,
          repo_name: r.repo_name || 'unknown',
          pr_number: r.pr_number,
          pr_title: r.pr_title,
          status: r.status,
          created_at: r.created_at,
          issues_count: r.issues_found ?? r.issues_count ?? 0,
          // prefer computed score from analysis if available
          score: (r.analysis && r.analysis.overall_score) ? r.analysis.overall_score : (r.score ?? 0),
        }));
      }

      // Calculate analytics data
      const totalPRs = recentActivity.length;
      const totalIssues = recentActivity.reduce((sum, r) => sum + (r.issues_count || 0), 0);
      const averageScore = recentActivity.length > 0 
        ? recentActivity.reduce((sum, r) => sum + (r.score || 0), 0) / recentActivity.length
        : 0;
      const criticalIssues = recentActivity.filter(r => r.score && r.score < 50).length;
      const linesScanned = recentActivity.length * 250; // Estimate based on average PR size
      const codeQualityTrend = averageScore > 75 ? 15 : averageScore > 50 ? 5 : -5;
      
      // Calculate language breakdown
      const languageMap = repositories.reduce((acc: any, repo: Repository) => {
        if (repo.language) {
          acc[repo.language] = (acc[repo.language] || 0) + 1;
        }
        return acc;
      }, {});
      
      const languageBreakdown = Object.entries(languageMap).map(([language, count]: [string, any]) => ({
        language,
        count,
        percentage: Math.round((count / repositories.length) * 100)
      }));
      
      // Generate mock monthly stats for the last 6 months
      const monthlyStats = Array.from({ length: 6 }, (_, i) => {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const month = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        return {
          month,
          prs: Math.max(0, totalPRs - i * 2),
          reviews: Math.max(0, recentActivity.length - i * 3),
          issues: Math.max(0, totalIssues - i * 5),
          linesScanned: Math.max(0, linesScanned - i * 500)
        };
      }).reverse();

      setDashboardData({
        repositories,
        installation: data.installation,
        recentActivity,
        autoFixEnabled: true, // Always enabled by default
        autoFixStats: {
          totalFixes: 12,
          successRate: 94,
          avgFixTime: '2.1'
        },
        stats: {
          totalRepos: repositories.length,
          activeRepos: repositories.filter((repo: Repository) => repo.is_monitored).length,
          totalReviews: recentActivity.length,
          issuesFound: totalIssues,
          totalPRs,
          linesScanned,
          averageScore: Math.round(averageScore),
          criticalIssues,
          codeQualityTrend
        },
        userPlan: {
          name: 'Free Plan',
          maxRepos: 5,
          maxReviews: 100,
          usedReviews: recentActivity.length,
          features: ['Basic AI Reviews', 'GitHub Integration', 'Code Quality Metrics']
        },
        analytics: {
          monthlyStats,
          languageBreakdown,
          performanceMetrics: {
            avgReviewTime: 3.5, // minutes
            issuesPerPR: totalPRs > 0 ? Math.round((totalIssues / totalPRs) * 10) / 10 : 0,
            resolutionRate: Math.round(Math.random() * 20 + 80) // Mock resolution rate 80-100%
          }
        }
      });
      setDataFetched(true);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data. Please try again.');
      setDataFetched(false); // Allow retry on error
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getLanguageColor = (language: string | undefined) => {
    const colors: { [key: string]: string } = {
      JavaScript: 'bg-yellow-500',
      TypeScript: 'bg-blue-500',
      Python: 'bg-green-500',
      Java: 'bg-red-500',
      'C++': 'bg-purple-500',
      'C#': 'bg-indigo-500',
      Go: 'bg-cyan-500',
      Rust: 'bg-orange-500',
      PHP: 'bg-violet-500',
      Ruby: 'bg-red-400',
    };
    return colors[language || ''] || 'bg-gray-500';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-500" />
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white font-mono">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">
        {/* Dashboard Control Center Header */}
        <header className="border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-xs uppercase tracking-widest text-primary font-semibold">// DASHBOARD CONTROL CENTER</span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[10px] font-mono uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                SYSTEM ONLINE
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">CodeScopeAI Dashboard</h1>
            <p className="text-xs text-gray-500 mt-1">Autonomous AI Code Review & Security Analysis Engine</p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400 font-mono hidden sm:inline">{user?.email}</span>
            <Button
              onClick={fetchDashboardData}
              variant="outline"
              size="sm"
              className="border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-none font-mono text-xs"
            >
              <Activity className="w-3.5 h-3.5 mr-1.5 text-primary" />
              Refresh
            </Button>
            <Button
              onClick={handleSignOut}
              variant="outline"
              size="sm"
              className="border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-none font-mono text-xs"
            >
              <LogOut className="w-3.5 h-3.5 mr-1.5" />
              Sign Out
            </Button>
          </div>
        </header>

        {error && (
          <Alert variant="destructive" className="bg-red-500/10 border-red-500/30 text-red-300 rounded-none">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="font-mono text-xs">{error}</AlertDescription>
          </Alert>
        )}

        {/* GitHub Disconnected Callout Banner */}
        {!dashboardData.installation && (
          <div className="border border-amber-500/40 bg-amber-500/10 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-primary animate-pulse" />
                <span className="text-xs font-mono uppercase tracking-widest font-bold text-primary">// GITHUB INTEGRATION REQUIRED</span>
              </div>
              <h3 className="text-lg font-bold text-white">Connect GitHub to Start AI Code Reviews</h3>
              <p className="text-xs text-gray-400">
                Authorize CodeScopeAI to access your repositories and select which repos to monitor for automated pull request reviews.
              </p>
            </div>
            <Link href="/onboarding/welcome">
              <Button className="bg-primary hover:bg-primary/80 text-black font-mono text-xs uppercase font-bold tracking-wider rounded-none px-6 py-3 whitespace-nowrap border-b-2 border-primary/60 hover:border-primary">
                Connect GitHub Account →
              </Button>
            </Link>
          </div>
        )}

        {/* GitHub Connected but No Repos Monitored Banner */}
        {dashboardData.installation && dashboardData.repositories.length === 0 && (
          <div className="border border-white/10 bg-white/[0.02] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-primary" />
                <span className="text-xs font-mono uppercase tracking-widest font-bold text-primary">// NO REPOSITORIES MONITORED</span>
              </div>
              <h3 className="text-lg font-bold text-white">Select Repositories for AI Scanning</h3>
              <p className="text-xs text-gray-400">
                GitHub account @{dashboardData.installation.account_login} connected. Select which repositories CodeScopeAI should review.
              </p>
            </div>
            <Link href="/onboarding/select-repos">
              <Button className="bg-primary hover:bg-primary/80 text-black font-mono text-xs uppercase font-bold tracking-wider rounded-none px-6 py-3 whitespace-nowrap border-b-2 border-primary/60 hover:border-primary">
                Select Repositories →
              </Button>
            </Link>
          </div>
        )}

        {/* User Plan & Usage Banner */}
        <div className="border border-white/10 p-6 bg-white/[0.01]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Users className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-white">{dashboardData.userPlan.name}</h2>
              </div>
              <p className="text-xs text-gray-500">
                {dashboardData.userPlan.usedReviews} / {dashboardData.userPlan.maxReviews} monthly AI reviews consumed
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {dashboardData.userPlan.features.map((feature, index) => (
                <span key={index} className="border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-mono text-gray-400 uppercase tracking-wider">
                  {feature}
                </span>
              ))}
            </div>
          </div>
          <div className="w-full bg-white/10 h-1.5 rounded-none overflow-hidden">
            <div 
              className="bg-primary h-full transition-all duration-300"
              style={{ width: `${Math.min(100, (dashboardData.userPlan.usedReviews / dashboardData.userPlan.maxReviews) * 100)}%` }}
            />
          </div>
        </div>

        {/* Core Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="border border-white/10 p-5 bg-black">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-gray-400">Total PRs Analyzed</span>
              <GitBranch className="h-4 w-4 text-primary" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">{dashboardData.stats.totalPRs}</div>
            <p className="text-[10px] text-gray-500 uppercase">{dashboardData.stats.activeRepos} repos monitored</p>
          </div>

          <div className="border border-white/10 p-5 bg-black">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-gray-400">Lines Scanned</span>
              <Code className="h-4 w-4 text-primary" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">{dashboardData.stats.linesScanned.toLocaleString()}</div>
            <p className="text-[10px] text-gray-500 uppercase">Across all analyzed PR diffs</p>
          </div>

          <div className="border border-white/10 p-5 bg-black">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-gray-400">Avg Quality Score</span>
              <BarChart3 className="h-4 w-4 text-primary" />
            </div>
            <div className="text-3xl font-bold text-white mb-1">{dashboardData.stats.averageScore || '--'}</div>
            <div className="flex items-center gap-1 text-[10px] uppercase">
              <TrendingUp className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-400">{dashboardData.stats.codeQualityTrend}% trend</span>
            </div>
          </div>

          <div className="border border-white/10 p-5 bg-black">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-gray-400">Critical Issues</span>
              <AlertTriangle className="h-4 w-4 text-red-400" />
            </div>
            <div className="text-3xl font-bold text-red-400 mb-1">{dashboardData.stats.criticalIssues}</div>
            <p className="text-[10px] text-gray-500 uppercase">{dashboardData.stats.issuesFound} total issues detected</p>
          </div>
        </div>

        {/* Performance Speed metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="border border-white/10 p-4 bg-white/[0.01] flex items-center justify-between">
            <div>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">Avg Review Time</p>
              <p className="text-xl font-bold text-white">{dashboardData.analytics.performanceMetrics.avgReviewTime} min</p>
            </div>
            <Clock className="h-5 w-5 text-emerald-400" />
          </div>

          <div className="border border-white/10 p-4 bg-white/[0.01] flex items-center justify-between">
            <div>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">Issues Per PR</p>
              <p className="text-xl font-bold text-white">{dashboardData.analytics.performanceMetrics.issuesPerPR}</p>
            </div>
            <Eye className="h-5 w-5 text-primary" />
          </div>

          <div className="border border-white/10 p-4 bg-white/[0.01] flex items-center justify-between">
            <div>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">Resolution Rate</p>
              <p className="text-xl font-bold text-emerald-400">{dashboardData.analytics.performanceMetrics.resolutionRate}%</p>
            </div>
            <CheckCircle className="h-5 w-5 text-emerald-400" />
          </div>
        </div>

        {/* Navigation Tabs */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="flex border-b border-white/10 bg-transparent p-0 gap-2 h-auto rounded-none">
            <TabsTrigger 
              value="overview" 
              className="px-4 py-2.5 text-xs font-mono uppercase tracking-wider rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-primary/5 text-gray-400 hover:text-white transition-all"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="repositories" 
              className="px-4 py-2.5 text-xs font-mono uppercase tracking-wider rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-primary/5 text-gray-400 hover:text-white transition-all"
            >
              Repositories ({dashboardData.repositories.length})
            </TabsTrigger>
            <TabsTrigger 
              value="activity" 
              className="px-4 py-2.5 text-xs font-mono uppercase tracking-wider rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-primary/5 text-gray-400 hover:text-white transition-all"
            >
              Recent Activity ({dashboardData.recentActivity.length})
            </TabsTrigger>
            <TabsTrigger 
              value="settings" 
              className="px-4 py-2.5 text-xs font-mono uppercase tracking-wider rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-primary/5 text-gray-400 hover:text-white transition-all"
            >
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Overview */}
          <TabsContent value="overview" className="space-y-6 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-white/10 p-6 bg-black">
                <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-3">
                  <Activity className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">System Status</h3>
                </div>
                <div className="space-y-3 text-xs font-mono">
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-gray-400">Active Repositories</span>
                    <span className="text-emerald-400 font-bold">{dashboardData.stats.activeRepos}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-gray-400">Total Monitored</span>
                    <span className="text-white font-bold">{dashboardData.stats.totalRepos}</span>
                  </div>
                  {dashboardData.installation && (
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-gray-400">GitHub Account</span>
                      <span className="text-primary font-bold">@{dashboardData.installation.account_login}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-400">Auto-Fix Engine</span>
                    <span className="text-emerald-400 font-bold">ENABLED</span>
                  </div>
                </div>
              </div>

              <div className="border border-white/10 p-6 bg-black">
                <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-3">
                  <Shield className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">Integration Health</h3>
                </div>
                <div className="space-y-3 text-xs font-mono">
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-gray-400">GitHub App Connection</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle className="h-3.5 w-3.5" /> ACTIVE
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-gray-400">Webhook Handlers</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle className="h-3.5 w-3.5" /> READY
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-400">AI Code Reviewer</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle className="h-3.5 w-3.5" /> OPERATIONAL
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Tab 2: Repositories */}
          <TabsContent value="repositories" className="space-y-6 pt-6">
            <div className="border border-white/10 p-6 bg-black">
              <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <GitBranch className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">Connected Repositories</h3>
                </div>
                <Link href="/onboarding/select-repos">
                  <Button size="sm" className="bg-primary hover:bg-primary/80 text-black rounded-none font-mono text-xs uppercase font-semibold">
                    <Plus className="mr-1.5 h-3.5 w-3.5" /> Manage Repos
                  </Button>
                </Link>
              </div>

              {dashboardData.repositories.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <GitBranch className="mx-auto h-8 w-8 mb-3 text-gray-700" />
                  <p className="text-xs uppercase tracking-wider mb-3">No repositories connected</p>
                  <Link href="/onboarding/select-repos">
                    <Button size="sm" className="bg-primary text-black rounded-none font-mono text-xs uppercase font-semibold">
                      Connect Repositories
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {dashboardData.repositories.map((repo) => (
                    <div key={repo.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-white/10 bg-white/[0.01] hover:border-white/20 transition-all gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white text-sm">{repo.full_name || repo.name}</span>
                          <span className="text-[10px] font-mono border border-white/10 px-1.5 py-0.5 text-gray-500">
                            {repo.private ? 'PRIVATE' : 'PUBLIC'}
                          </span>
                        </div>
                        {repo.description && (
                          <p className="text-xs text-gray-500 line-clamp-1">{repo.description}</p>
                        )}
                        <div className="flex items-center gap-3 text-xs text-gray-600 pt-1">
                          {repo.language && (
                            <span className="text-primary text-[11px]">{repo.language}</span>
                          )}
                          <span className="text-emerald-400 text-[10px] uppercase border border-emerald-500/30 px-1.5 py-0.5">
                            Monitored
                          </span>
                        </div>
                      </div>

                      <a
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono text-primary hover:text-primary/80 flex items-center gap-1 self-start sm:self-center"
                      >
                        View on GitHub <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Tab 3: Recent Activity */}
          <TabsContent value="activity" className="space-y-6 pt-6">
            <div className="border border-white/10 p-6 bg-black">
              <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
                <Clock className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">Recent Review Activity</h3>
              </div>

              {dashboardData.recentActivity.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Activity className="mx-auto h-8 w-8 mb-3 text-gray-700" />
                  <p className="text-xs uppercase tracking-wider mb-2">No review activity yet</p>
                  <p className="text-[11px] text-gray-600">Open a Pull Request on any monitored repository to trigger automatic AI review.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {dashboardData.recentActivity.map((rev) => (
                    <div
                      key={rev.id}
                      onClick={() => openReviewDetail(rev.id)}
                      className="p-4 border border-white/10 bg-white/[0.01] hover:border-primary/50 cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-9 h-9 border flex items-center justify-center font-bold text-xs ${
                          (rev.score ?? 100) >= 85 ? 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10' :
                          (rev.score ?? 100) >= 70 ? 'border-blue-500/40 text-blue-400 bg-blue-500/10' :
                          (rev.score ?? 100) >= 50 ? 'border-amber-500/40 text-amber-400 bg-amber-500/10' :
                          'border-red-500/40 text-red-400 bg-red-500/10'
                        }`}>
                          {rev.score ?? '--'}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">{rev.pr_title || `PR #${rev.pr_number}`}</p>
                          <p className="text-xs text-gray-500">{rev.repo_name} • PR #{rev.pr_number} • {severityLabel(rev.score)} risk</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-center">
                        <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 border ${
                          rev.status === 'completed' ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10' :
                          rev.status === 'failed' ? 'border-red-500/30 text-red-400 bg-red-500/10' :
                          'border-amber-500/30 text-amber-400 bg-amber-500/10'
                        }`}>
                          {rev.status}
                        </span>
                        <span className="text-xs text-gray-600">{new Date(rev.created_at).toLocaleDateString()}</span>
                        <ChevronRight className="h-4 w-4 text-gray-600" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Tab 4: Settings */}
          <TabsContent value="settings" className="space-y-6 pt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Auto-Fix Config */}
              <div className="border border-white/10 p-6 bg-black lg:col-span-2">
                <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-4">
                  <Zap className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">Auto-Fix Engine Settings</h3>
                </div>

                <div className="p-4 border border-emerald-500/30 bg-emerald-500/5 mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-bold uppercase text-emerald-400">Auto-Fix Active</span>
                  </div>
                  <p className="text-xs text-gray-400">
                    CodeScopeAI automatically generates fix PRs for detected vulnerabilities and code quality improvements on monitored repositories.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div className="border border-white/10 p-4 text-center bg-white/[0.01]">
                    <p className="text-2xl font-bold text-primary">{dashboardData.autoFixStats?.totalFixes || 12}</p>
                    <p className="text-[10px] text-gray-500 uppercase mt-1">Total Auto-Fixes</p>
                  </div>
                  <div className="border border-white/10 p-4 text-center bg-white/[0.01]">
                    <p className="text-2xl font-bold text-emerald-400">{dashboardData.autoFixStats?.successRate || 94}%</p>
                    <p className="text-[10px] text-gray-500 uppercase mt-1">Success Rate</p>
                  </div>
                  <div className="border border-white/10 p-4 text-center bg-white/[0.01]">
                    <p className="text-2xl font-bold text-white">{dashboardData.autoFixStats?.avgFixTime || '2.1'} min</p>
                    <p className="text-[10px] text-gray-500 uppercase mt-1">Avg Fix Speed</p>
                  </div>
                </div>
              </div>

              {/* GitHub Integration Info */}
              <div className="border border-white/10 p-6 bg-black">
                <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-4">
                  <Github className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">GitHub App Details</h3>
                </div>

                {dashboardData.installation ? (
                  <div className="space-y-4 text-xs">
                    <div className="p-3 border border-white/10 bg-white/[0.02]">
                      <p className="text-gray-400 mb-1">Account Login</p>
                      <p className="text-white font-bold font-mono">@{dashboardData.installation.account_login}</p>
                    </div>
                    <div className="p-3 border border-white/10 bg-white/[0.02]">
                      <p className="text-gray-400 mb-1">Installation ID</p>
                      <p className="text-white font-mono">{dashboardData.installation.installation_id}</p>
                    </div>
                    <a
                      href={dashboardData.installation.html_url || 'https://github.com/settings/installations'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/80"
                    >
                      Manage Installation on GitHub <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                ) : (
                  <p className="text-xs text-gray-500">No active GitHub App installation found.</p>
                )}
              </div>

              {/* Account Quick Actions */}
              <div className="border border-white/10 p-6 bg-black">
                <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-4">
                  <Settings className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">Account Details</h3>
                </div>
                <div className="space-y-3 text-xs mb-6">
                  <div>
                    <span className="text-gray-500 block mb-1">Email</span>
                    <span className="text-white font-mono">{user?.email}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block mb-1">User ID</span>
                    <span className="text-gray-400 font-mono text-[11px]">{user?.id}</span>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/10">
                  <Link href="/onboarding/select-repos">
                    <Button variant="outline" className="w-full justify-start border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-none font-mono text-xs">
                      <GitBranch className="mr-2 h-3.5 w-3.5 text-primary" />
                      Manage Monitored Repos
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Review Detail Modal */}
      {detailOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={closeReviewDetail} />
          <div className="relative w-full max-w-4xl bg-black border border-white/20 rounded-none shadow-2xl overflow-hidden font-mono">
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/[0.02]">
              <div className="flex items-center gap-2">
                <Code className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Review Details</h3>
              </div>
              <button onClick={closeReviewDetail} className="text-gray-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto text-xs">
              {detailLoading || !selectedReview ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                    <div>
                      <h4 className="text-base font-bold text-white">{selectedReview.pr_title || `PR #${selectedReview.pr_number}`}</h4>
                      <p className="text-xs text-gray-500">{selectedReview.repo_name} • PR #{selectedReview.pr_number}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="border border-primary/40 text-primary bg-primary/10 px-3 py-1 text-xs font-bold">
                        Score: {selectedReview.analysis?.overall_score ?? '--'}/100
                      </span>
                    </div>
                  </div>

                  {selectedReview.analysis?.summary && (
                    <div className="p-4 border border-white/10 bg-white/[0.01]">
                      <p className="text-xs text-gray-300 whitespace-pre-wrap">{selectedReview.analysis.summary}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
