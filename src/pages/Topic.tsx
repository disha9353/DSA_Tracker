import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ExternalLink, BookOpen, Play, CheckCircle, Clock, X, Bookmark, BookmarkCheck } from 'lucide-react';

interface Problem {
  id: string;
  problem_id: string;
  title: string;
  description: string;
  difficulty: string;
  leetcode_url?: string;
  geeksforgeeks_url?: string;
  youtube_url?: string;
  tags: string[];
}

interface UserProgress {
  id?: string;
  problem_id: string;
  status: string;
  notes?: string;
  solution_code?: string;
  solved_at?: string;
}

const Topic = () => {
  const { topic } = useParams<{ topic: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [problems, setProblems] = useState<Problem[]>([]);
  const [userProgress, setUserProgress] = useState<Record<string, UserProgress>>({});
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [solutionCode, setSolutionCode] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (topic) {
      fetchProblems();
      fetchUserProgress();
      fetchBookmarks();
    }
  }, [user, topic, navigate]);

  const fetchProblems = async () => {
    try {
      const { data, error } = await supabase
        .from('problems')
        .select('*')
        .eq('topic', decodeURIComponent(topic!))
        .order('difficulty', { ascending: true });

      if (error) throw error;
      setProblems(data || []);
    } catch (error) {
      console.error('Error fetching problems:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch problems"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProgress = async () => {
    try {
      const { data, error } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', user?.id)
        .eq('topic', decodeURIComponent(topic!));

      if (error) throw error;
      
      const progressMap: Record<string, UserProgress> = {};
      data?.forEach(p => {
        progressMap[p.problem_id] = p;
      });
      setUserProgress(progressMap);
    } catch (error) {
      console.error('Error fetching progress:', error);
    }
  };

  const fetchBookmarks = async () => {
    try {
      const { data, error } = await supabase
        .from('bookmarks')
        .select('problem_id')
        .eq('user_id', user?.id)
        .eq('topic', decodeURIComponent(topic!));

      if (error) throw error;
      
      const bookmarkSet = new Set(data?.map(b => b.problem_id) || []);
      setBookmarks(bookmarkSet);
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
    }
  };

  const handleSaveProgress = async () => {
    if (!selectedProblem || !status) return;

    try {
      const progressData = {
        user_id: user?.id,
        problem_id: selectedProblem.problem_id,
        problem_title: selectedProblem.title,
        topic: decodeURIComponent(topic!),
        difficulty: selectedProblem.difficulty,
        status,
        notes: notes || null,
        solution_code: solutionCode || null,
        solved_at: status === 'Solved' ? new Date().toISOString() : null
      };

      const existingProgress = userProgress[selectedProblem.problem_id];
      
      if (existingProgress?.id) {
        const { error } = await supabase
          .from('user_progress')
          .update(progressData)
          .eq('id', existingProgress.id);
        
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('user_progress')
          .insert(progressData);
        
        if (error) throw error;
      }

      await fetchUserProgress();
      setDialogOpen(false);
      toast({
        title: "Success!",
        description: `Progress saved for ${selectedProblem.title}`
      });
    } catch (error) {
      console.error('Error saving progress:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save progress"
      });
    }
  };

  const toggleBookmark = async (problem: Problem) => {
    try {
      const isBookmarked = bookmarks.has(problem.problem_id);
      
      if (isBookmarked) {
        const { error } = await supabase
          .from('bookmarks')
          .delete()
          .eq('user_id', user?.id)
          .eq('problem_id', problem.problem_id);
        
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('bookmarks')
          .insert({
            user_id: user?.id,
            problem_id: problem.problem_id,
            problem_title: problem.title,
            topic: decodeURIComponent(topic!),
            difficulty: problem.difficulty
          });
        
        if (error) throw error;
      }

      await fetchBookmarks();
      toast({
        title: isBookmarked ? "Bookmark removed" : "Bookmarked!",
        description: `${problem.title} ${isBookmarked ? 'removed from' : 'added to'} bookmarks`
      });
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update bookmark"
      });
    }
  };

  const openProgressDialog = (problem: Problem) => {
    setSelectedProblem(problem);
    const progress = userProgress[problem.problem_id];
    setStatus(progress?.status || '');
    setNotes(progress?.notes || '');
    setSolutionCode(progress?.solution_code || '');
    setDialogOpen(true);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600 bg-green-100';
      case 'Medium': return 'text-orange-600 bg-orange-100';
      case 'Hard': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (problemId: string) => {
    const progress = userProgress[problemId];
    if (!progress) return null;
    
    switch (progress.status) {
      case 'Solved': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'Attempted': return <Clock className="h-4 w-4 text-orange-600" />;
      case 'Skipped': return <X className="h-4 w-4 text-red-600" />;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading problems...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/topics')}
            className="mb-4"
          >
            ← Back to Topics
          </Button>
          <h1 className="text-4xl font-bold mb-2">{decodeURIComponent(topic!)}</h1>
          <p className="text-xl text-muted-foreground">
            {problems.length} curated problems to master {decodeURIComponent(topic!)}
          </p>
        </div>

        <div className="space-y-4">
          {problems.map((problem) => {
            const progress = userProgress[problem.problem_id];
            const isBookmarked = bookmarks.has(problem.problem_id);
            
            return (
              <Card key={problem.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        {getStatusIcon(problem.problem_id)}
                        <CardTitle className="text-lg">{problem.title}</CardTitle>
                        <Badge className={getDifficultyColor(problem.difficulty)}>
                          {problem.difficulty}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{problem.description}</p>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleBookmark(problem)}
                      >
                        {isBookmarked ? 
                          <BookmarkCheck className="h-4 w-4 text-primary" /> : 
                          <Bookmark className="h-4 w-4" />
                        }
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {problem.tags.map(tag => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    {problem.leetcode_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={problem.leetcode_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-3 w-3 mr-1" />
                          LeetCode
                        </a>
                      </Button>
                    )}
                    
                    {problem.geeksforgeeks_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={problem.geeksforgeeks_url} target="_blank" rel="noopener noreferrer">
                          <BookOpen className="h-3 w-3 mr-1" />
                          GeeksforGeeks
                        </a>
                      </Button>
                    )}
                    
                    {problem.youtube_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={problem.youtube_url} target="_blank" rel="noopener noreferrer">
                          <Play className="h-3 w-3 mr-1" />
                          Video Tutorial
                        </a>
                      </Button>
                    )}
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-muted-foreground">
                      {progress && (
                        <span>Status: <Badge variant="secondary">{progress.status}</Badge></span>
                      )}
                    </div>
                    
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                      <DialogTrigger asChild>
                        <Button 
                          variant={progress ? "secondary" : "default"}
                          onClick={() => openProgressDialog(problem)}
                        >
                          {progress ? 'Update Progress' : 'Mark Progress'}
                        </Button>
                      </DialogTrigger>
                      
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>{selectedProblem?.title}</DialogTitle>
                        </DialogHeader>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium">Status</label>
                            <Select value={status} onValueChange={setStatus}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Solved">Solved</SelectItem>
                                <SelectItem value="Attempted">Attempted</SelectItem>
                                <SelectItem value="Skipped">Skipped</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div>
                            <label className="text-sm font-medium">Notes</label>
                            <Textarea
                              placeholder="Add your notes, approach, or key insights..."
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              rows={3}
                            />
                          </div>
                          
                          <div>
                            <label className="text-sm font-medium">Solution Code</label>
                            <Textarea
                              placeholder="Paste your solution code here..."
                              value={solutionCode}
                              onChange={(e) => setSolutionCode(e.target.value)}
                              rows={8}
                              className="font-mono text-sm"
                            />
                          </div>
                          
                          <div className="flex justify-end space-x-2">
                            <Button variant="outline" onClick={() => setDialogOpen(false)}>
                              Cancel
                            </Button>
                            <Button onClick={handleSaveProgress} disabled={!status}>
                              Save Progress
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Topic;