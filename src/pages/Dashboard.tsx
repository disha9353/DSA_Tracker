import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Trophy, Target, Calendar, TrendingUp, Book, CheckCircle } from 'lucide-react';

interface DashboardStats {
  totalSolved: number;
  totalProblems: number;
  currentStreak: number;
  maxStreak: number;
  solvedToday: number;
  recentActivity: any[];
  topicProgress: Record<string, { solved: number; total: number }>;
}

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalSolved: 0,
    totalProblems: 0,
    currentStreak: 0,
    maxStreak: 0,
    solvedToday: 0,
    recentActivity: [],
    topicProgress: {}
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    fetchDashboardStats();
  }, [user, navigate]);

  const fetchDashboardStats = async () => {
    try {
      // Get user profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      // Get total problems count
      const { data: problems, count: totalProblems } = await supabase
        .from('problems')
        .select('topic', { count: 'exact' });

      // Get user progress
      const { data: progress } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', user?.id)
        .order('updated_at', { ascending: false });

      // Calculate stats
      const solvedProgress = progress?.filter(p => p.status === 'Solved') || [];
      const today = new Date().toDateString();
      const solvedToday = solvedProgress.filter(p => 
        new Date(p.solved_at || p.updated_at).toDateString() === today
      ).length;

      // Topic progress
      const topicProgress: Record<string, { solved: number; total: number }> = {};
      
      // Initialize with all topics
      problems?.forEach(p => {
        if (!topicProgress[p.topic]) {
          topicProgress[p.topic] = { solved: 0, total: 0 };
        }
        topicProgress[p.topic].total++;
      });

      // Add solved counts
      solvedProgress.forEach(p => {
        if (topicProgress[p.topic]) {
          topicProgress[p.topic].solved++;
        }
      });

      setStats({
        totalSolved: profile?.total_solved || 0,
        totalProblems: totalProblems || 0,
        currentStreak: profile?.current_streak || 0,
        maxStreak: profile?.max_streak || 0,
        solvedToday,
        recentActivity: progress?.slice(0, 10) || [],
        topicProgress
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const progressPercentage = stats.totalProblems > 0 
    ? Math.round((stats.totalSolved / stats.totalProblems) * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-xl text-muted-foreground">
            Track your DSA learning progress and achievements
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Solved</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSolved}</div>
              <p className="text-xs text-muted-foreground">
                out of {stats.totalProblems} problems
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
              <Trophy className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.currentStreak}</div>
              <p className="text-xs text-muted-foreground">
                Max: {stats.maxStreak} days
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Solved Today</CardTitle>
              <Target className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.solvedToday}</div>
              <p className="text-xs text-muted-foreground">
                Keep the momentum going!
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Progress</CardTitle>
              <TrendingUp className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progressPercentage}%</div>
              <Progress value={progressPercentage} className="mt-2 h-2" />
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Topic Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Book className="h-5 w-5 mr-2" />
                Topic Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(stats.topicProgress).map(([topic, progress]) => {
                const percentage = progress.total > 0 
                  ? Math.round((progress.solved / progress.total) * 100)
                  : 0;
                
                return (
                  <div key={topic} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{topic}</span>
                      <span className="text-muted-foreground">
                        {progress.solved}/{progress.total}
                      </span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats.recentActivity.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">
                    Start solving problems to see your activity here!
                  </p>
                ) : (
                  stats.recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.problem_title}</p>
                        <p className="text-xs text-muted-foreground">{activity.topic}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge 
                          variant={
                            activity.status === 'Solved' ? 'default' : 
                            activity.status === 'Attempted' ? 'secondary' : 'outline'
                          }
                          className="text-xs"
                        >
                          {activity.status}
                        </Badge>
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${
                            activity.difficulty === 'Easy' ? 'text-green-600' :
                            activity.difficulty === 'Medium' ? 'text-orange-600' : 'text-red-600'
                          }`}
                        >
                          {activity.difficulty}
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;