import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  ArrowLeft, 
  ExternalLink, 
  AlertTriangle, 
  CheckCircle, 
  FileCode,
  TrendingDown,
  TrendingUp,
  Code2
} from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useReview } from "@/hooks/useReviews";
import { useParams, Link } from "wouter";
import { formatDistanceToNow } from "date-fns";

export default function ReviewDetail() {
  const params = useParams();
  const reviewId = params.id as string;
  const { data: review, isLoading, error } = useReview(reviewId);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-400">Loading review...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !review) {
    return (
      <DashboardLayout>
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {error?.message || "Review not found"}
          </AlertDescription>
        </Alert>
      </DashboardLayout>
    );
  }

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical':
        return 'bg-red-500/20 text-red-500 border-red-500/30';
      case 'high':
        return 'bg-orange-500/20 text-orange-500 border-orange-500/30';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
      default:
        return 'bg-blue-500/20 text-blue-500 border-blue-500/30';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    if (score >= 40) return 'text-orange-500';
    return 'text-red-500';
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in-up">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/dashboard/reviews">
            <Button
              variant="outline"
              size="sm"
              className="border-white/10 bg-white/5 hover:bg-white/10 text-white"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-white mb-1">
              PR #{review.pr_number}: {review.pr_title || 'Untitled'}
            </h1>
            <div className="flex items-center gap-3 text-sm text-gray-400">
              <span>{review.repo_name}</span>
              <span>•</span>
              <span>{formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}</span>
              <a
                href={`https://github.com/${review.repo_name}/pull/${review.pr_number}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 inline-flex items-center gap-1"
              >
                View on GitHub
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Score Card */}
        <Card className="bg-white/5 border border-white/10 rounded-2xl p-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className={`text-6xl font-bold mb-2 ${getScoreColor(review.analysis?.score || 0)}`}>
                {review.analysis?.score || 0}
              </div>
              <div className="text-gray-400 text-sm">Quality Score</div>
              <div className="flex items-center justify-center gap-1 mt-2">
                {(review.analysis?.score || 0) >= 60 ? (
                  <TrendingUp className="w-4 h-4 text-green-500" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-500" />
                )}
                <span className={`text-sm ${(review.analysis?.score || 0) >= 60 ? 'text-green-500' : 'text-red-500'}`}>
                  {(review.analysis?.score || 0) >= 60 ? 'Good' : 'Needs Work'}
                </span>
              </div>
            </div>

            <div className="text-center border-l border-white/10 pl-6">
              <div className="text-4xl font-bold text-white mb-2">
                {review.issues_count}
              </div>
              <div className="text-gray-400 text-sm">Issues Found</div>
              <div className="text-xs text-gray-500 mt-2">
                Across {review.analysis?.files_analyzed || 0} files
              </div>
            </div>

            <div className="text-center border-l border-white/10 pl-6">
              <div className="text-4xl font-bold text-white mb-2">
                {review.analysis?.files_analyzed || 0}
              </div>
              <div className="text-gray-400 text-sm">Files Analyzed</div>
              <div className="text-xs text-gray-500 mt-2">
                {review.analysis?.lines_analyzed || 0} lines of code
              </div>
            </div>

            <div className="text-center border-l border-white/10 pl-6">
              <Badge
                className={`${
                  review.status === 'completed'
                    ? 'bg-green-500/20 text-green-500 border-green-500/30'
                    : review.status === 'in_progress'
                    ? 'bg-blue-500/20 text-blue-500 border-blue-500/30'
                    : 'bg-red-500/20 text-red-500 border-red-500/30'
                } text-lg px-4 py-2`}
              >
                {review.status === 'completed' ? (
                  <><CheckCircle className="w-4 h-4 mr-2" /> Completed</>
                ) : review.status === 'in_progress' ? (
                  <>In Progress</>
                ) : (
                  <><AlertTriangle className="w-4 h-4 mr-2" /> Failed</>
                )}
              </Badge>
              <div className="text-gray-400 text-sm mt-3">Status</div>
            </div>
          </div>
        </Card>

        {/* Summary */}
        {review.analysis?.summary && (
          <Card className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Code2 className="w-5 h-5 text-primary" />
              Analysis Summary
            </h2>
            <p className="text-gray-300 leading-relaxed">{review.analysis.summary}</p>
          </Card>
        )}

        {/* Issues */}
        {review.analysis?.issues && review.analysis.issues.length > 0 && (
          <Card className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-500" />
              Issues Found ({review.analysis.issues.length})
            </h2>
            <div className="space-y-4">
              {review.analysis.issues.map((issue: any, index: number) => (
                <div
                  key={index}
                  className="bg-white/5 rounded-lg p-4 border border-white/10 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge className={getSeverityColor(issue.severity)}>
                        {issue.severity}
                      </Badge>
                      <Badge variant="outline" className="border-white/20 text-gray-300">
                        {issue.type}
                      </Badge>
                    </div>
                    {issue.file && (
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <FileCode className="w-3 h-3" />
                        <span>{issue.file}</span>
                        {issue.line && <span>Line {issue.line}</span>}
                      </div>
                    )}
                  </div>
                  
                  <p className="text-white font-medium mb-2">{issue.message}</p>
                  
                  {issue.suggestion && (
                    <div className="bg-green-500/10 border border-green-500/20 rounded p-3 mt-3">
                      <p className="text-sm text-green-400 font-medium mb-1">💡 Suggestion:</p>
                      <p className="text-sm text-gray-300">{issue.suggestion}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* No Issues */}
        {review.issues_count === 0 && (
          <Card className="bg-white/5 border border-white/10 rounded-2xl p-12">
            <div className="text-center">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-2">No Issues Found! 🎉</h3>
              <p className="text-gray-400">
                This pull request passed all checks with a quality score of {review.analysis?.score || 0}/100
              </p>
            </div>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
