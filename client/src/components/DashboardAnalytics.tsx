import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown,
  Shield, 
  Code, 
  Activity,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  PieChart,
  Calendar,
  GitBranch,
  Zap,
  Target,
  Award,
  Clock
} from 'lucide-react';

interface AnalyticsData {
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
    securityMetrics: {
      totalVulnerabilities: number;
      highSeverity: number;
      mediumSeverity: number;
      lowSeverity: number;
      fixed: number;
      avgTimeToFix: number; // in hours
    };
    performanceMetrics: {
      avgAnalysisTime: number; // in seconds
      autoFixRate: number; // percentage
      falsePositiveRate: number; // percentage
    };
    weeklyTrends: {
      week: string;
      quality: number;
      security: number;
      performance: number;
    }[];
  };
}

interface DashboardAnalyticsProps {
  data: AnalyticsData;
  loading?: boolean;
}

export default function DashboardAnalytics({ data, loading = false }: DashboardAnalyticsProps) {
  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="space-y-0 pb-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-full"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const { stats, analytics } = data;
  
  // Calculate trends and percentages
  const securityTrend = analytics.weeklyTrends.length >= 2 
    ? analytics.weeklyTrends[analytics.weeklyTrends.length - 1].security - 
      analytics.weeklyTrends[analytics.weeklyTrends.length - 2].security
    : 0;
    
  const qualityTrend = stats.codeQualityTrend || 0;
  const fixRate = analytics.securityMetrics.totalVulnerabilities > 0 
    ? (analytics.securityMetrics.fixed / analytics.securityMetrics.totalVulnerabilities) * 100 
    : 0;

  return (
    <div className="space-y-6">
      {/* Key Metrics Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">Total Reviews</CardTitle>
            <Activity className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{stats.totalReviews.toLocaleString()}</div>
            <p className="text-xs text-blue-600 flex items-center mt-1">
              <TrendingUp className="h-3 w-3 mr-1" />
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700">Code Quality</CardTitle>
            <Award className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{stats.averageScore}/100</div>
            <p className="text-xs text-green-600 flex items-center mt-1">
              {qualityTrend >= 0 ? (
                <TrendingUp className="h-3 w-3 mr-1" />
              ) : (
                <TrendingDown className="h-3 w-3 mr-1" />
              )}
              {qualityTrend >= 0 ? '+' : ''}{qualityTrend}% trend
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-700">Security Issues</CardTitle>
            <Shield className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-900">{analytics.securityMetrics.totalVulnerabilities}</div>
            <p className="text-xs text-orange-600 flex items-center mt-1">
              <Target className="h-3 w-3 mr-1" />
              {fixRate.toFixed(1)}% fixed
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-700">Lines Scanned</CardTitle>
            <Code className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900">
              {(stats.linesScanned / 1000).toFixed(1)}K
            </div>
            <p className="text-xs text-purple-600 flex items-center mt-1">
              <Clock className="h-3 w-3 mr-1" />
              Avg {analytics.performanceMetrics.avgAnalysisTime}s analysis
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Security Dashboard */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-red-500" />
              Security Overview
            </CardTitle>
            <CardDescription>
              Vulnerability detection and resolution tracking
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Critical Issues</span>
              <Badge variant="destructive" className="text-xs">
                {analytics.securityMetrics.highSeverity}
              </Badge>
            </div>
            <Progress 
              value={(analytics.securityMetrics.highSeverity / analytics.securityMetrics.totalVulnerabilities) * 100} 
              className="h-2"
            />
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Medium Issues</span>
              <Badge variant="secondary" className="text-xs">
                {analytics.securityMetrics.mediumSeverity}
              </Badge>
            </div>
            <Progress 
              value={(analytics.securityMetrics.mediumSeverity / analytics.securityMetrics.totalVulnerabilities) * 100} 
              className="h-2"
            />
            
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Low Issues</span>
              <Badge variant="outline" className="text-xs">
                {analytics.securityMetrics.lowSeverity}
              </Badge>
            </div>
            <Progress 
              value={(analytics.securityMetrics.lowSeverity / analytics.securityMetrics.totalVulnerabilities) * 100} 
              className="h-2"
            />

            <div className="pt-2 border-t">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Auto-fix Rate</span>
                <span className="font-medium">{analytics.performanceMetrics.autoFixRate}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Avg Time to Fix</span>
                <span className="font-medium">{analytics.securityMetrics.avgTimeToFix}h</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-500" />
              Language Breakdown
            </CardTitle>
            <CardDescription>
              Code analysis by programming language
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.languageBreakdown.slice(0, 5).map((lang, index) => (
                <div key={lang.language} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div 
                      className={`w-3 h-3 rounded-full ${
                        index === 0 ? 'bg-blue-500' :
                        index === 1 ? 'bg-green-500' :
                        index === 2 ? 'bg-yellow-500' :
                        index === 3 ? 'bg-purple-500' : 'bg-gray-500'
                      }`}
                    />
                    <span className="text-sm font-medium">{lang.language}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={lang.percentage} className="w-16 h-2" />
                    <span className="text-xs text-muted-foreground">{lang.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            Performance Metrics
          </CardTitle>
          <CardDescription>
            System efficiency and analysis performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="text-2xl font-bold text-yellow-700">
                {analytics.performanceMetrics.avgAnalysisTime}s
              </div>
              <div className="text-sm text-yellow-600">Avg Analysis Time</div>
            </div>
            
            <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="text-2xl font-bold text-green-700">
                {analytics.performanceMetrics.autoFixRate}%
              </div>
              <div className="text-sm text-green-600">Auto-fix Success</div>
            </div>
            
            <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-2xl font-bold text-blue-700">
                {(100 - analytics.performanceMetrics.falsePositiveRate).toFixed(1)}%
              </div>
              <div className="text-sm text-blue-600">Accuracy Rate</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            Weekly Quality Trends
          </CardTitle>
          <CardDescription>
            Code quality, security, and performance trends over time
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.weeklyTrends.slice(-4).map((week, index) => (
              <div key={week.week} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{week.week}</span>
                  <span className="text-muted-foreground">Week {index + 1}</span>
                </div>
                
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Quality Score</span>
                    <span>{week.quality}/100</span>
                  </div>
                  <Progress value={week.quality} className="h-1" />
                </div>
                
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Security Score</span>
                    <span>{week.security}/100</span>
                  </div>
                  <Progress value={week.security} className="h-1" />
                </div>
                
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Performance Score</span>
                    <span>{week.performance}/100</span>
                  </div>
                  <Progress value={week.performance} className="h-1" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
