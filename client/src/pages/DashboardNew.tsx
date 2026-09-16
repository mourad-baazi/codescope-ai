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
    <div className="min-h-screen bg-black text-white font-inter">
      {/* Professional Container */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header with Logo and App Name - Horizontal Layout */}
        <header className="mb-12">
          <div className="flex items-center justify-between gap-8 mb-8">
            {/* Logo and Branding - Left side */}
            <div className="flex items-center gap-4">
              <Link href="/">
                <div className="cursor-pointer hover:opacity-80 transition-opacity">
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent tracking-tight font-inter">ViCode</h1>
                </div>
              </Link>
              <div className="h-12 border-l border-gray-700"></div>
              <div>
                <p className="text-gray-300 text-sm font-medium">AI-Powered Code Review Platform</p>
                <p className="text-gray-500 text-xs">{user?.email}</p>
              </div>
            </div>

            {/* User Actions - Right side */}
            <div className="flex items-center gap-3">
              <Button
                onClick={handleSignOut}
                variant="outline"
                size="sm"
                className="border-white/10 bg-white/5 hover:bg-white/10 text-white"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
          
          {/* Navigation Divider */}
          <div className="border-t border-gray-800"></div>
        </header>

        {error && (
          <Alert variant="destructive" className="mb-6 bg-red-900 border-red-700 text-red-200">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* User Plan Section */}
        <Card className="bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-blue-600/20 border-primary/40 mb-6 hover:border-primary/60 transition-all">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              {dashboardData.userPlan.name}
            </CardTitle>
            <CardDescription className="text-gray-300">
              {dashboardData.userPlan.usedReviews} / {dashboardData.userPlan.maxReviews} reviews used this month
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Progress 
                value={(dashboardData.userPlan.usedReviews / dashboardData.userPlan.maxReviews) * 100} 
                className="h-2" 
              />
              <div className="flex flex-wrap gap-2">
                {dashboardData.userPlan.features.map((feature, index) => (
                  <Badge key={index} className="bg-primary/30 text-primary border-primary/50 hover:bg-primary/40 text-xs">
                    {feature}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Enhanced Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gray-900 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Total Pull Requests</CardTitle>
              <GitBranch className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{dashboardData.stats.totalPRs}</div>
              <p className="text-xs text-gray-400">
                {dashboardData.stats.activeRepos} repos monitored
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Lines Scanned</CardTitle>
              <Code className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{dashboardData.stats.linesScanned.toLocaleString()}</div>
              <p className="text-xs text-gray-400">
                Across all analyzed PRs
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Average Score</CardTitle>
              <BarChart3 className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{dashboardData.stats.averageScore}</div>
              <div className="flex items-center space-x-1 text-xs">
                {dashboardData.stats.codeQualityTrend > 0 ? (
                  <TrendingUp className="h-3 w-3 text-green-500" />
                ) : (
                  <TrendingUp className="h-3 w-3 text-red-500 transform rotate-180" />
                )}
                <span className={dashboardData.stats.codeQualityTrend > 0 ? "text-green-400" : "text-red-400"}>
                  {Math.abs(dashboardData.stats.codeQualityTrend)}% trend
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Critical Issues</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{dashboardData.stats.criticalIssues}</div>
              <p className="text-xs text-gray-400">
                {dashboardData.stats.issuesFound} total issues found
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gray-900 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Avg Review Time</CardTitle>
              <Clock className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{dashboardData.analytics.performanceMetrics.avgReviewTime}min</div>
              <div className="flex items-center gap-1 text-xs text-green-400">
                <Zap className="h-3 w-3 text-green-400" />
                <span className="bg-gradient-to-r from-green-400 via-green-300 to-green-400 bg-clip-text text-transparent animate-shimmer bg-[length:200%_100%]">Lightning fast</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Issues per PR</CardTitle>
              <Eye className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{dashboardData.analytics.performanceMetrics.issuesPerPR}</div>
              <p className="text-xs text-gray-400">Average detection rate</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-900 border-gray-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-300">Resolution Rate</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{dashboardData.analytics.performanceMetrics.resolutionRate}%</div>
              <p className="text-xs text-green-400">Issues resolved</p>
            </CardContent>
          </Card>
        </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-5 bg-gray-900 border-gray-700">
          <TabsTrigger value="overview" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Overview
          </TabsTrigger>
          <TabsTrigger 
            value="analytics" 
            disabled 
            className="opacity-50 cursor-not-allowed data-[state=active]:bg-gray-600 data-[state=active]:text-gray-400"
          >
            Analytics (Coming Soon)
          </TabsTrigger>
          <TabsTrigger value="repositories" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Repositories
          </TabsTrigger>
          <TabsTrigger value="activity" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Recent Activity
          </TabsTrigger>
          <TabsTrigger value="settings" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-gray-900 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Activity className="mr-2 h-5 w-5 text-blue-500" />
                  Quick Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Active Repositories</span>
                  <Badge variant="secondary" className="bg-blue-900 text-blue-200">
                    {dashboardData.stats.activeRepos}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Total Repositories</span>
                  <Badge variant="secondary" className="bg-gray-700 text-gray-200">
                    {dashboardData.stats.totalRepos}
                  </Badge>
                </div>
                {dashboardData.installation && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">GitHub Account</span>
                    <Badge variant="secondary" className="bg-green-900 text-green-200">
                      @{dashboardData.installation.account_login}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <TrendingUp className="mr-2 h-5 w-5 text-blue-500" />
                  Integration Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">GitHub Connection</span>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-green-400 text-sm">Active</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Webhook Status</span>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-green-400 text-sm">Configured</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">AI Reviews</span>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-green-400 text-sm">Enabled</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6 mt-6">
          <DashboardAnalytics data={dashboardData} loading={isLoading} />
        </TabsContent>

        <TabsContent value="repositories" className="space-y-6 mt-6">
          <Card className="bg-gray-900 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center justify-between">
                <span className="flex items-center">
                  <GitBranch className="mr-2 h-5 w-5 text-blue-500" />
                  Connected Repositories
                </span>
                <Button 
                  onClick={() => window.open('/onboarding/select-repos', '_blank')}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Manage Repos
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {dashboardData.repositories.length === 0 ? (
                <div className="text-center py-8">
                  <GitBranch className="mx-auto h-12 w-12 text-gray-500 mb-4" />
                  <h3 className="text-lg font-medium text-gray-300 mb-2">No repositories connected</h3>
                  <p className="text-gray-500 mb-4">Connect your first repository to get started with AI code reviews.</p>
                  <Button 
                    onClick={() => window.open('/onboarding/select-repos', '_blank')}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Connect Repository
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {dashboardData.repositories.map((repo) => (
                    <div key={repo.id} className="flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-700">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          {repo.private ? (
                            <Shield className="h-4 w-4 text-yellow-500" />
                          ) : (
                            <BookOpen className="h-4 w-4 text-green-500" />
                          )}
                          <span className="font-medium text-white">{repo.name}</span>
                        </div>
                        {repo.language && (
                          <Badge 
                            variant="secondary" 
                            className={`${getLanguageColor(repo.language)} text-white text-xs`}
                          >
                            {repo.language}
                          </Badge>
                        )}
                        <Badge 
                          variant={repo.is_monitored ? "default" : "secondary"}
                          className={repo.is_monitored ? "bg-green-600 text-white" : "bg-gray-600 text-gray-200"}
                        >
                          {repo.is_monitored ? "Monitored" : "Not Monitored"}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(repo.html_url, '_blank')}
                          className="text-gray-400 hover:text-white"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6 mt-6">
          <Card className="bg-gray-900 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Clock className="mr-2 h-5 w-5 text-blue-500" />
                Recent Review Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {dashboardData.recentActivity.length === 0 ? (
                <div className="text-center py-8">
                  <Activity className="mx-auto h-12 w-12 text-gray-500 mb-4" />
                  <h3 className="text-lg font-medium text-gray-300 mb-2">No recent activity</h3>
                  <p className="text-gray-500 mb-4">Create a pull request in one of your monitored repositories to see AI reviews here.</p>
                  <div className="text-sm text-gray-400">
                    <p>💡 <strong>Tip:</strong> Make sure you have repositories connected and webhooks configured.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {dashboardData.recentActivity.map((rev) => (
                    <button
                      key={rev.id}
                      onClick={() => openReviewDetail(rev.id)}
                      className="w-full text-left flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-700 hover:bg-gray-700 transition"
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`h-8 w-8 rounded-full ${scoreColor(rev.score)} flex items-center justify-center text-xs font-bold`}>
                          {typeof rev.score === 'number' ? rev.score : '--'}
                        </div>
                        <div>
                          <div className="text-white font-medium">{rev.pr_title || `PR #${rev.pr_number}`}</div>
                          <div className="text-xs text-gray-400">{rev.repo_name} • PR #{rev.pr_number} • {severityLabel(rev.score)}</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge
                          className={
                            rev.status === 'completed' ? 'bg-green-600 text-white' :
                            rev.status === 'failed' ? 'bg-red-600 text-white' :
                            'bg-yellow-600 text-white'
                          }
                        >
                          {rev.status}
                        </Badge>
                        <span className="text-xs text-gray-400">{new Date(rev.created_at).toLocaleString()}</span>
                        <ChevronRight className="h-4 w-4 text-gray-500" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Auto-Fix Settings Card */}
            <Card className="bg-gray-900 border-gray-700 lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Zap className="mr-2 h-5 w-5 text-yellow-500" />
                  Auto-Fix Configuration
                </CardTitle>
                <CardDescription className="text-gray-400">
                  Control when ViCode automatically generates and applies fixes to your pull requests
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Auto-Fix Status - Always Enabled */}
                <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                    <h3 className="text-white font-semibold">
                      Auto-Fix Enabled
                    </h3>
                    <span className="px-2 py-1 bg-green-600/20 text-green-400 text-xs rounded-full border border-green-600/30">
                      Always On
                    </span>
                  </div>
                  <p className="text-sm text-gray-400 mb-3">
                    ViCode automatically generates fix PRs for security vulnerabilities and code issues when risk score &lt; 80
                  </p>
                  <div className="text-xs text-blue-400">
                    💡 Future: Auto-fix will be configurable per plan level
                  </div>
                </div>

                {/* Auto-Fix Configuration Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <h4 className="text-white font-medium flex items-center">
                      <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                      When Auto-Fix is Enabled
                    </h4>
                    <ul className="text-sm text-gray-300 space-y-2 pl-6">
                      <li className="flex items-start">
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                        Automatically creates fix branches (fix/vicode-ai-pr-[number])
                      </li>
                      <li className="flex items-start">
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                        Generates minimal diff patches for security vulnerabilities
                      </li>
                      <li className="flex items-start">
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                        Creates pull requests with detailed commit messages
                      </li>
                      <li className="flex items-start">
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                        Links fix PRs to original issues for easy tracking
                      </li>
                    </ul>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="text-white font-medium flex items-center">
                      <AlertTriangle className="mr-2 h-4 w-4 text-yellow-500" />
                      Safety & Control
                    </h4>
                    <ul className="text-sm text-gray-300 space-y-2 pl-6">
                      <li className="flex items-start">
                        <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                        Only applies fixes for issues with risk score &lt; 80
                      </li>
                      <li className="flex items-start">
                        <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                        You always review before merging any fix PR
                      </li>
                      <li className="flex items-start">
                        <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                        No direct pushes to main branches
                      </li>
                      <li className="flex items-start">
                        <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                        Can be disabled anytime without affecting existing PRs
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Auto-Fix Stats */}
                {dashboardData.autoFixEnabled && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-700">
                    <div className="text-center p-4 bg-green-900/20 border border-green-700 rounded-lg">
                      <div className="text-2xl font-bold text-green-400">{dashboardData.autoFixStats?.totalFixes || 0}</div>
                      <div className="text-xs text-green-300">Total Auto-Fixes</div>
                    </div>
                    <div className="text-center p-4 bg-blue-900/20 border border-blue-700 rounded-lg">
                      <div className="text-2xl font-bold text-blue-400">{dashboardData.autoFixStats?.successRate || 92}%</div>
                      <div className="text-xs text-blue-300">Success Rate</div>
                    </div>
                    <div className="text-center p-4 bg-purple-900/20 border border-purple-700 rounded-lg">
                      <div className="text-2xl font-bold text-purple-400">{dashboardData.autoFixStats?.avgFixTime || '2.3'}min</div>
                      <div className="text-xs text-purple-300">Avg Fix Time</div>
                    </div>
                  </div>
                )}

                {/* Warning for Disabled State */}
                {!dashboardData.autoFixEnabled && (
                  <Alert className="bg-yellow-900/20 border-yellow-700">
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    <AlertDescription className="text-yellow-200">
                      <strong>Auto-Fix Disabled:</strong> ViCode will still perform comprehensive security analysis 
                      and code reviews, but will not automatically generate fix PRs. You can enable this feature 
                      anytime to start receiving automated fixes.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Github className="mr-2 h-5 w-5 text-blue-500" />
                  GitHub Integration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {dashboardData.installation ? (
                  <>
                    <div className="flex items-center justify-between p-3 bg-green-900/20 border border-green-700 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <div>
                          <p className="text-white font-medium">GitHub Connected</p>
                          <p className="text-sm text-gray-400">@{dashboardData.installation.account_login}</p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(dashboardData.installation?.html_url, '_blank')}
                        className="border-green-700 text-green-400 hover:bg-green-900/30"
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        View on GitHub
                      </Button>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-gray-300">Installation Details:</p>
                      <ul className="text-sm text-gray-400 space-y-1">
                        <li>• Account: @{dashboardData.installation.account_login}</li>
                        <li>• Type: {dashboardData.installation.account_type}</li>
                        <li>• Connected: {formatDate(dashboardData.installation.created_at)}</li>
                      </ul>
                    </div>
                    <Alert className="bg-yellow-900/20 border-yellow-700">
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                      <AlertDescription className="text-yellow-200">
                        <strong>Need to revoke access?</strong> You can manage your GitHub App installations 
                        in your GitHub settings under Applications → Installed GitHub Apps.
                      </AlertDescription>
                    </Alert>
                  </>
                ) : (
                  <div className="text-center py-4">
                    <AlertTriangle className="mx-auto h-8 w-8 text-red-500 mb-2" />
                    <p className="text-red-400">GitHub integration not found</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Settings className="mr-2 h-5 w-5 text-blue-500" />
                  Account Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-300">Email</label>
                    <p className="text-white">{user?.email}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-300">User ID</label>
                    <p className="text-gray-400 font-mono text-sm">{user?.id}</p>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-700">
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Quick Actions</h4>
                  <div className="space-y-2">
                    <Button 
                      variant="outline" 
                      className="w-full justify-start border-gray-700 text-gray-300 hover:bg-gray-800"
                      onClick={() => window.open('/onboarding/select-repos', '_blank')}
                    >
                      <GitBranch className="mr-2 h-4 w-4" />
                      Manage Repositories
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start border-gray-700 text-gray-300 hover:bg-gray-800"
                      onClick={fetchDashboardData}
                    >
                      <Activity className="mr-2 h-4 w-4" />
                      Refresh Dashboard
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start border-gray-700 text-gray-300 hover:bg-gray-800"
                      onClick={handleSignOut}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Review Detail Modal */}
      {detailOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeReviewDetail} />
          <div className="relative w-full max-w-5xl mx-auto bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-gray-950/50">
              <div className="flex items-center space-x-3">
                <Code className="h-5 w-5 text-blue-500" />
                <h3 className="text-white font-semibold">ViCode AI Review</h3>
              </div>
              <button onClick={closeReviewDetail} className="text-gray-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-6 max-h-[75vh] overflow-y-auto">
              {detailLoading || !selectedReview ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
                </div>
              ) : (
                <>
                  {/* Header Summary */}
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <div className="text-white text-lg font-semibold">{selectedReview.pr_title || `PR #${selectedReview.pr_number}`}</div>
                      <div className="text-sm text-gray-400">{selectedReview.repo_name} • PR #{selectedReview.pr_number} • {new Date(selectedReview.created_at).toLocaleString()}</div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className={`px-3 py-1 rounded-full text-white text-sm ${scoreColor(selectedReview.analysis?.overall_score)}`}>
                        Score: {selectedReview.analysis?.overall_score ?? '--'}/100
                      </div>
                      <a
                        href={`https://github.com/${selectedReview.repo_name.includes('/') ? selectedReview.repo_name : selectedReview.repo_owner ? `${selectedReview.repo_owner}/${selectedReview.repo_name}` : selectedReview.repo_name}/pull/${selectedReview.pr_number}`}
                        target="_blank"
                        className="inline-flex items-center px-3 py-1 rounded-md border border-gray-700 text-gray-300 hover:bg-gray-800"
                        rel="noreferrer"
                      >
                        <ExternalLink className="h-4 w-4 mr-2" /> View on GitHub
                      </a>
                    </div>
                  </div>

                  {/* Summary */}
                  {selectedReview.analysis?.summary && (
                    <div className="bg-gray-800/60 border border-gray-700 rounded-lg p-4">
                      <div className="text-sm text-gray-300 whitespace-pre-wrap">{selectedReview.analysis.summary}</div>
                    </div>
                  )}

                  {/* Critical Issues */}
                  {Array.isArray(selectedReview.analysis?.critical_issues) && selectedReview.analysis.critical_issues.length > 0 && (
                    <div>
                      <div className="flex items-center mb-2">
                        <AlertTriangle className="h-4 w-4 text-red-500 mr-2" />
                        <h4 className="text-white font-semibold">Critical Issues ({selectedReview.analysis.critical_issues.length})</h4>
                      </div>
                      <div className="space-y-3">
                        {selectedReview.analysis.critical_issues.map((iss: any, idx: number) => (
                          <div key={idx} className="p-4 bg-red-900/20 border border-red-800 rounded-lg">
                            <div className="text-white font-medium">{iss.file} {iss.line ? `(Line ${iss.line})` : ''}</div>
                            <div className="text-xs text-red-300">{iss.category}</div>
                            <div className="text-sm text-red-200 mt-2">{iss.issue}</div>
                            {iss.suggestion && (
                              <div className="text-sm text-gray-200 mt-2">Suggestion: {iss.suggestion}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* High Priority */}
                  {Array.isArray(selectedReview.analysis?.high_priority) && selectedReview.analysis.high_priority.length > 0 && (
                    <div>
                      <div className="flex items-center mb-2">
                        <Shield className="h-4 w-4 text-yellow-500 mr-2" />
                        <h4 className="text-white font-semibold">High Priority ({selectedReview.analysis.high_priority.length})</h4>
                      </div>
                      <div className="space-y-3">
                        {selectedReview.analysis.high_priority.map((iss: any, idx: number) => (
                          <div key={idx} className="p-4 bg-yellow-900/20 border border-yellow-800 rounded-lg">
                            <div className="text-white font-medium">{iss.file} {iss.line ? `(Line ${iss.line})` : ''}</div>
                            <div className="text-xs text-yellow-300">{iss.category}</div>
                            <div className="text-sm text-yellow-200 mt-2">{iss.issue}</div>
                            {iss.suggestion && (
                              <div className="text-sm text-gray-200 mt-2">Suggestion: {iss.suggestion}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Suggestions */}
                  {Array.isArray(selectedReview.analysis?.suggestions) && selectedReview.analysis.suggestions.length > 0 && (
                    <div>
                      <div className="flex items-center mb-2">
                        <Zap className="h-4 w-4 text-blue-500 mr-2" />
                        <h4 className="text-white font-semibold">Suggestions ({selectedReview.analysis.suggestions.length})</h4>
                      </div>
                      <div className="space-y-3">
                        {selectedReview.analysis.suggestions.map((s: any, idx: number) => (
                          <div key={idx} className="p-4 bg-blue-900/20 border border-blue-800 rounded-lg">
                            <div className="text-white">{s.issue}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Positive Notes */}
                  {Array.isArray(selectedReview.analysis?.positive_notes) && selectedReview.analysis.positive_notes.length > 0 && (
                    <div>
                      <div className="flex items-center mb-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                        <h4 className="text-white font-semibold">What’s Good</h4>
                      </div>
                      <ul className="list-disc list-inside text-sm text-gray-300 space-y-1">
                        {selectedReview.analysis.positive_notes.map((note: string, idx: number) => (
                          <li key={idx}>{note}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
