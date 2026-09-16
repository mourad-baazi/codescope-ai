import { useState, useEffect } from 'react';
import { useLocation, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Github, 
  Search, 
  AlertCircle, 
  Loader2, 
  Lock, 
  Unlock,
  GitBranch,
  Home
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface Repository {
  id: number;
  name: string;
  full_name: string;
  owner: string;
  private: boolean;
  html_url: string;
  description: string | null;
  language: string | null;
  topics: string[];
  default_branch: string;
  is_selected: boolean;
  is_monitored: boolean;
}

export default function SelectRepos() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [selectedRepos, setSelectedRepos] = useState<Set<number>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchRepositories();
    }
  }, [user]);

  const fetchRepositories = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/github/repositories?user_id=${user?.id}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch repositories');
      }

      const data = await response.json();
      setRepositories(data.repositories);
      
      const preSelected = new Set<number>(
        data.repositories
          .filter((repo: Repository) => repo.is_selected)
          .map((repo: Repository) => repo.id)
      );
      setSelectedRepos(preSelected);
    } catch (error) {
      console.error('Error fetching repositories:', error);
      setError('Failed to load repositories. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRepoToggle = (repoId: number) => {
    const newSelected = new Set(selectedRepos);
    if (newSelected.has(repoId)) {
      newSelected.delete(repoId);
    } else {
      newSelected.add(repoId);
    }
    setSelectedRepos(newSelected);
  };

  const handleSelectAll = () => {
    const filteredRepos = getFilteredRepositories();
    const hasAllSelected = filteredRepos.every(repo => selectedRepos.has(repo.id));
    
    if (hasAllSelected) {
      const newSelected = new Set(selectedRepos);
      filteredRepos.forEach(repo => newSelected.delete(repo.id));
      setSelectedRepos(newSelected);
    } else {
      const allFiltered = filteredRepos.map(repo => repo.id);
      setSelectedRepos(new Set([...Array.from(selectedRepos), ...allFiltered]));
    }
  };

  const handleContinue = async () => {
    if (selectedRepos.size === 0) {
      setError('Please select at least one repository to continue.');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch('/api/github/repositories/select', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user?.id,
          repository_ids: Array.from(selectedRepos)
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.details || data.error || 'Failed to save selected repositories');
      }

      setLocation('/onboarding/setup-complete');
    } catch (err: any) {
      console.error('Error saving repositories:', err);
      setError(err?.message || 'Failed to save selected repositories. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const getFilteredRepositories = () => {
    return repositories.filter(repo =>
      repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      repo.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      repo.language?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const filteredRepositories = getFilteredRepositories();
  const hasAllFilteredSelected = filteredRepositories.length > 0 && 
    filteredRepositories.every(repo => selectedRepos.has(repo.id));

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-gray-500 font-mono text-sm">Loading repositories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navbar */}
      <nav className="border-b border-white/10 bg-black">
        <div className="container mx-auto px-6 py-4 max-w-4xl flex items-center justify-between">
          <Link href="/">
            <span className="text-white font-bold text-xl font-mono tracking-tight cursor-pointer hover:text-primary transition-colors">CodeScopeAI</span>
          </Link>
          <Link href="/">
            <span className="text-gray-400 hover:text-white font-mono text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer py-1 px-3 border border-white/10 hover:border-white/30 transition-all">
              <Home className="h-3.5 w-3.5 text-primary" />
              Home Page
            </span>
          </Link>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-12 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs font-mono uppercase tracking-widest text-primary mb-4">Step 2 of 3</p>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Select Repositories
          </h1>
          <p className="text-gray-500">
            Choose which repositories CodeScopeAI should monitor for pull requests.
          </p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6 bg-red-500/10 border-red-500/30 rounded-none">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Search and Controls */}
        <div className="border border-white/10 p-4 mb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-white font-semibold font-mono">
              {repositories.length} {repositories.length === 1 ? 'repository' : 'repositories'}
            </span>
            <span className="text-gray-600 font-mono text-xs">|</span>
            <span className="text-xs text-primary font-mono font-semibold">
              {selectedRepos.size} selected
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-600" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-56 bg-white/5 border-white/10 text-white rounded-none placeholder:text-gray-600"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSelectAll}
              disabled={filteredRepositories.length === 0}
              className="border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-none font-mono text-xs"
            >
              {hasAllFilteredSelected ? 'Deselect All' : 'Select All'}
            </Button>
          </div>
        </div>

        {/* Repository List */}
        <div className="mb-8 border border-white/10 border-t-0">
          {filteredRepositories.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Github className="h-8 w-8 mx-auto mb-4 text-gray-700" />
              <p className="font-mono text-sm">
                {searchTerm ? 'No repositories match your search.' : 'No repositories found.'}
              </p>
            </div>
          ) : (
            filteredRepositories.map((repo) => (
              <div 
                key={repo.id} 
                className={`flex items-start gap-4 p-4 border-b border-white/5 last:border-b-0 cursor-pointer hover:bg-white/[0.02] transition-colors ${
                  selectedRepos.has(repo.id) ? 'bg-primary/5 border-l-2 border-l-primary' : ''
                }`}
                onClick={() => handleRepoToggle(repo.id)}
              >
                <Checkbox
                  checked={selectedRepos.has(repo.id)}
                  onChange={() => handleRepoToggle(repo.id)}
                  className="mt-1"
                />
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {repo.private ? (
                      <Lock className="h-3 w-3 text-gray-600" />
                    ) : (
                      <Unlock className="h-3 w-3 text-gray-600" />
                    )}
                    <h3 className="font-semibold text-white text-sm truncate">{repo.full_name}</h3>
                    <span className="text-[10px] font-mono text-gray-600 border border-white/10 px-1.5 py-0.5">
                      {repo.private ? 'Private' : 'Public'}
                    </span>
                  </div>
                  
                  {repo.description && (
                    <p className="text-xs text-gray-500 mb-2 line-clamp-1">{repo.description}</p>
                  )}
                  
                  <div className="flex items-center gap-4 text-xs text-gray-600 font-mono">
                    {repo.language && (
                      <span>{repo.language}</span>
                    )}
                    <span className="flex items-center gap-1">
                      <GitBranch className="h-3 w-3" />
                      {repo.default_branch}
                    </span>
                  </div>
                </div>

                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-primary hover:text-primary/80 text-xs font-mono"
                >
                  View &rarr;
                </a>
              </div>
            ))
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center">
          <Button 
            variant="ghost" 
            onClick={() => setLocation('/onboarding/connect-github')}
            className="text-gray-500 hover:text-white rounded-none font-mono text-xs"
          >
            &larr; Back
          </Button>
          
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-600 font-mono">
              {selectedRepos.size} selected
            </span>
            <Button
              onClick={handleContinue}
              disabled={selectedRepos.size === 0 || isSaving}
              size="lg"
              className="bg-primary hover:bg-primary/80 text-black rounded-none font-mono text-sm uppercase tracking-wider font-semibold border-b-2 border-primary/60 hover:border-primary transition-all"
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Continue →'
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
