import { Link } from "wouter";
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
        <div className="flex items-center justify-between border-b border-white/10 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1 font-mono">Monitored Repositories</h1>
            <p className="text-xs text-gray-500 font-mono">Repositories active for CodeScopeAI pull request scanning</p>
          </div>
          <Link href="/onboarding/select-repos">
            <Button className="bg-primary hover:bg-primary/80 text-black rounded-none font-mono text-xs uppercase font-bold tracking-wider px-4 py-2 border-b-2 border-primary/60 hover:border-primary">
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Manage Repositories
            </Button>
          </Link>
        </div>

        {/* Repositories List */}
        {loading ? (
          <div className="text-center py-12 text-gray-500 font-mono text-xs">Loading repositories...</div>
        ) : repositories.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 font-mono">
            {repositories.map((repo) => (
              <Card
                key={repo.id}
                className="bg-black border border-white/10 rounded-none p-6 hover:border-white/20 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <GitBranch className="w-4 h-4 text-primary" />
                      <h3 className="text-lg font-bold text-white">{repo.name}</h3>
                      <span className="px-2 py-0.5 border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[10px] uppercase font-bold">
                        {repo.status}
                      </span>
                    </div>
                    <a
                      href={repo.url.startsWith('http') ? repo.url : `https://${repo.url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-500 hover:text-primary transition-colors text-xs flex items-center gap-1"
                    >
                      {repo.url}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <p className="text-xl font-bold text-white">{repo.prs_count}</p>
                      <p className="text-[10px] text-gray-500 uppercase">PRs Scanned</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] text-gray-500 uppercase">Last Review</p>
                      <p className="text-white text-xs">
                        {repo.last_review_at 
                          ? formatDistanceToNow(new Date(repo.last_review_at), { addSuffix: true })
                          : "Never"
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-black border border-white/10 rounded-none p-12 text-center font-mono">
            <GitBranch className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">No repositories connected</h3>
            <p className="text-gray-500 text-xs mb-6">Select repositories for CodeScopeAI to monitor and review pull requests</p>
            <Link href="/onboarding/select-repos">
              <Button className="bg-primary hover:bg-primary/80 text-black rounded-none font-mono text-xs uppercase font-bold tracking-wider border-b-2 border-primary/60 hover:border-primary">
                <Plus className="w-4 h-4 mr-2" />
                Select Repositories
              </Button>
            </Link>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
