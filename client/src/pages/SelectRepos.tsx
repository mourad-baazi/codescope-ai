import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  Github, 
  Search, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  Lock, 
  Unlock,
  Star,
  GitBranch,
  Calendar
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
      
      // Pre-select already monitored repositories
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
    const allFiltered = filteredRepos.map(repo => repo.id);
    const hasAllSelected = filteredRepos.every(repo => selectedRepos.has(repo.id));
    
    if (hasAllSelected) {
      // Deselect all filtered repos
      const newSelected = new Set(selectedRepos);
      filteredRepos.forEach(repo => newSelected.delete(repo.id));
      setSelectedRepos(newSelected);
    } else {
      // Select all filtered repos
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
        throw new Error('Failed to save selected repositories');
      }

      setLocation('/onboarding/setup-complete');
    } catch (error) {
      console.error('Error saving repositories:', error);
      setError('Failed to save selected repositories. Please try again.');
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <Card className="w-96">
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
              <p className="text-slate-600 dark:text-slate-400">Loading your repositories...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <CheckCircle className="h-8 w-8 text-green-600 mr-3" />
            <Github className="h-8 w-8 text-slate-700 dark:text-slate-300" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Select Repositories
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Choose which repositories you want ViCode to monitor for pull requests
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Search and Controls */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle>Your Repositories</CardTitle>
                  <CardDescription>
                    {repositories.length} repositories found • {selectedRepos.size} selected
                  </CardDescription>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      placeholder="Search repositories..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSelectAll}
                    disabled={filteredRepositories.length === 0}
                  >
                    {hasAllFilteredSelected ? 'Deselect All' : 'Select All'}
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Repository List */}
          <div className="space-y-3 mb-8">
            {filteredRepositories.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Github className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 dark:text-slate-400">
                    {searchTerm ? 'No repositories match your search.' : 'No repositories found.'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredRepositories.map((repo) => (
                <Card 
                  key={repo.id} 
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedRepos.has(repo.id) 
                      ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-950' 
                      : ''
                  }`}
                  onClick={() => handleRepoToggle(repo.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-4">
                      <Checkbox
                        checked={selectedRepos.has(repo.id)}
                        onChange={() => handleRepoToggle(repo.id)}
                        className="mt-1"
                      />
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-2">
                          {repo.private ? (
                            <Lock className="h-4 w-4 text-amber-600" />
                          ) : (
                            <Unlock className="h-4 w-4 text-green-600" />
                          )}
                          <h3 className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {repo.full_name}
                          </h3>
                          <Badge variant={repo.private ? "secondary" : "outline"} className="text-xs">
                            {repo.private ? 'Private' : 'Public'}
                          </Badge>
                        </div>
                        
                        {repo.description && (
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-2 line-clamp-2">
                            {repo.description}
                          </p>
                        )}
                        
                        <div className="flex items-center space-x-4 text-xs text-slate-500 dark:text-slate-400">
                          {repo.language && (
                            <div className="flex items-center space-x-1">
                              <div className="w-2 h-2 bg-blue-500 rounded-full" />
                              <span>{repo.language}</span>
                            </div>
                          )}
                          <div className="flex items-center space-x-1">
                            <GitBranch className="h-3 w-3" />
                            <span>{repo.default_branch}</span>
                          </div>
                        </div>
                        
                        {repo.topics && repo.topics.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {repo.topics.slice(0, 3).map((topic) => (
                              <Badge key={topic} variant="outline" className="text-xs">
                                {topic}
                              </Badge>
                            ))}
                            {repo.topics.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{repo.topics.length - 3} more
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <div className="text-right">
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          View on GitHub →
                        </a>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center">
            <Button 
              variant="ghost" 
              onClick={() => setLocation('/onboarding/connect-github')}
              className="text-slate-600 dark:text-slate-400"
            >
              ← Back
            </Button>
            
            <div className="flex items-center space-x-4">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {selectedRepos.size} repositories selected
              </p>
              <Button
                onClick={handleContinue}
                disabled={selectedRepos.size === 0 || isSaving}
                size="lg"
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Continue Setup →'
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
