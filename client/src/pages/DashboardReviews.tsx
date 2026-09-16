import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileCheck, AlertTriangle, CheckCircle, Clock, ExternalLink } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useReviews } from "@/hooks/useReviews";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { Link } from "wouter";

export default function DashboardReviews() {
  const [page, setPage] = useState(0);
  const limit = 10;
  const { data: reviews = [], isLoading, error } = useReviews(limit, page * limit);

  const getSeverityFromScore = (score: number | undefined): 'critical' | 'high' | 'medium' | 'low' => {
    if (!score) return 'medium';
    if (score < 30) return 'critical';
    if (score < 50) return 'high';
    if (score < 70) return 'medium';
    return 'low';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-500/20 text-red-500';
      case 'high':
        return 'bg-orange-500/20 text-orange-500';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-500';
      default:
        return 'bg-green-500/20 text-green-500';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in-up">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Review History</h1>
            <p className="text-gray-400">View all your code review reports</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="border-white/10 bg-white/5 hover:bg-white/10 text-white"
              disabled
            >
              Filter
            </Button>
            <Button
              variant="outline"
              className="border-white/10 bg-white/5 hover:bg-white/10 text-white"
              disabled
            >
              Export
            </Button>
          </div>
        </div>

        {/* Reviews Table */}
        <Card className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-white/10">
                <tr className="bg-white/5">
                  <th className="text-left text-sm font-semibold text-gray-400 px-6 py-4">Repository</th>
                  <th className="text-left text-sm font-semibold text-gray-400 px-6 py-4">PR</th>
                  <th className="text-left text-sm font-semibold text-gray-400 px-6 py-4">Title</th>
                  <th className="text-left text-sm font-semibold text-gray-400 px-6 py-4">Issues</th>
                  <th className="text-left text-sm font-semibold text-gray-400 px-6 py-4">Score</th>
                  <th className="text-left text-sm font-semibold text-gray-400 px-6 py-4">Status</th>
                  <th className="text-left text-sm font-semibold text-gray-400 px-6 py-4">Time</th>
                  <th className="text-left text-sm font-semibold text-gray-400 px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-gray-400">
                      Loading reviews...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-red-400">
                      Error loading reviews: {error.message}
                    </td>
                  </tr>
                ) : reviews.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-gray-400">
                      No reviews yet. Start by setting up GitHub webhooks for your repositories.
                    </td>
                  </tr>
                ) : (
                  reviews.map((review) => {
                    const [repoOwner, repoName] = review.repo_name.split('/');
                    const severity = getSeverityFromScore(review.analysis?.score);
                    
                    return (
                      <tr
                        key={review.id}
                        className="border-b border-white/5 hover:bg-white/5 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <FileCheck className="w-4 h-4 text-primary" />
                            <span className="text-white text-sm">{review.repo_name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <a
                            href={`https://github.com/${review.repo_name}/pull/${review.pr_number}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:text-primary/80 font-medium text-sm inline-flex items-center gap-1"
                          >
                            #{review.pr_number}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-white text-sm font-medium">{review.pr_title || 'Untitled PR'}</p>
                            <p className="text-gray-400 text-xs">
                              {review.analysis?.files_analyzed || 0} files • {review.analysis?.lines_analyzed || 0} lines
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-white font-semibold">{review.issues_count}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getSeverityColor(severity)}`}
                          >
                            <AlertTriangle className="w-3 h-3" />
                            {review.analysis?.score || 0}/100
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                              review.status === "completed"
                                ? "bg-green-500/20 text-green-500"
                                : review.status === "in_progress"
                                ? "bg-blue-500/20 text-blue-500"
                                : "bg-red-500/20 text-red-500"
                            }`}
                          >
                            {review.status === "completed" ? (
                              <CheckCircle className="w-3 h-3" />
                            ) : review.status === "in_progress" ? (
                              <Clock className="w-3 h-3" />
                            ) : (
                              <AlertTriangle className="w-3 h-3" />
                            )}
                            {review.status === "completed" ? "Completed" : review.status === "in_progress" ? "In Progress" : "Failed"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-400 text-sm">
                            {formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <Link href={`/dashboard/reviews/${review.id}`}>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-white/10 bg-white/5 hover:bg-white/10 text-white"
                            >
                              View
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!isLoading && reviews.length > 0 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-white/10">
              <div className="text-sm text-gray-400">
                Showing {page * limit + 1}-{Math.min((page + 1) * limit, page * limit + reviews.length)} reviews
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-white/10 bg-white/5 hover:bg-white/10 text-white"
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-white/10 bg-white/5 hover:bg-white/10 text-white"
                  onClick={() => setPage(page + 1)}
                  disabled={reviews.length < limit}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
