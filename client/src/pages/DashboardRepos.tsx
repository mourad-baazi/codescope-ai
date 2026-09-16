import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GitBranch, Plus, Settings, ExternalLink } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useRepositories } from "@/hooks/useRepositories";
import { formatDistanceToNow } from "date-fns";

export default function DashboardRepos() {
  const { repositories, loading } = useRepositories();

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in-up">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Repositories</h1>
            <p className="text-gray-400">Manage your connected repositories</p>
          </div>
          <Button className="bg-primary hover:bg-primary/90 text-white">
            <Plus className="w-4 h-4 mr-2" />
            Connect Repository
          </Button>
        </div>

        {/* Repositories List */}
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading repositories...</div>
        ) : repositories.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {repositories.map((repo, index) => (
              <Card
                key={repo.id}
                className="stagger-item animate-in bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-white/20 transition-all"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <GitBranch className="w-5 h-5 text-primary" />
                      <h3 className="text-xl font-bold text-white">{repo.name}</h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          repo.status === "active"
                            ? "bg-green-500/20 text-green-500"
                            : repo.status === "paused"
                            ? "bg-yellow-500/20 text-yellow-500"
                            : "bg-red-500/20 text-red-500"
                        }`}
                      >
                        {repo.status.charAt(0).toUpperCase() + repo.status.slice(1)}
                      </span>
                    </div>
                    <a
                      href={repo.url.startsWith('http') ? repo.url : `https://${repo.url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-primary transition-colors text-sm flex items-center gap-1"
                    >
                      {repo.url}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-white">{repo.prs_count}</p>
                      <p className="text-sm text-gray-400">PRs Reviewed</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-400">Last Review</p>
                      <p className="text-white font-medium">
                        {repo.last_review_at 
                          ? formatDistanceToNow(new Date(repo.last_review_at), { addSuffix: true })
                          : "Never"
                        }
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-white/10 bg-white/5 hover:bg-white/10 text-white"
                      >
                        <Settings className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
            <GitBranch className="w-16 h-16 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No repositories connected</h3>
            <p className="text-gray-400 mb-6">Connect your first repository to start reviewing code</p>
            <Button className="bg-primary hover:bg-primary/90 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Connect Repository
            </Button>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
