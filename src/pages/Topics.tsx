import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Book, Code, Database, GitBranch, Network, Zap } from 'lucide-react';

interface TopicStats {
  topic: string;
  total: number;
  solved: number;
  attempted: number;
  easy: number;
  medium: number;
  hard: number;
}

const Topics = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [topicStats, setTopicStats] = useState<TopicStats[]>([]);
  const [loading, setLoading] = useState(true);

  const topicIcons = {
    'Arrays': Database,
    'Strings': Book,
    'Trees': GitBranch,
    'Graphs': Network,
    'Dynamic Programming': Zap,
    'Linked Lists': Code
  };

  const topicColors = {
    'Arrays': 'from-blue-500 to-blue-600',
    'Strings': 'from-green-500 to-green-600', 
    'Trees': 'from-orange-500 to-orange-600',
    'Graphs': 'from-red-500 to-red-600',
    'Dynamic Programming': 'from-purple-500 to-purple-600',
    'Linked Lists': 'from-cyan-500 to-cyan-600'
  };

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    fetchTopicStats();
  }, [user, navigate]);

  const fetchTopicStats = async () => {
    try {
      // Get all problems grouped by topic
      const { data: problems } = await supabase
        .from('problems')
        .select('topic, difficulty');

      // Get user progress
      const { data: progress } = await supabase
        .from('user_progress')
        .select('topic, status, difficulty')
        .eq('user_id', user?.id);

      if (problems) {
        const stats: Record<string, TopicStats> = {};
        
        // Initialize stats for all topics
        problems.forEach(problem => {
          if (!stats[problem.topic]) {
            stats[problem.topic] = {
              topic: problem.topic,
              total: 0,
              solved: 0,
              attempted: 0,
              easy: 0,
              medium: 0,
              hard: 0
            };
          }
          stats[problem.topic].total++;
          stats[problem.topic][problem.difficulty.toLowerCase() as 'easy' | 'medium' | 'hard']++;
        });

        // Add progress data
        progress?.forEach(p => {
          if (stats[p.topic]) {
            if (p.status === 'Solved') {
              stats[p.topic].solved++;
            } else if (p.status === 'Attempted') {
              stats[p.topic].attempted++;
            }
          }
        });

        setTopicStats(Object.values(stats));
      }
    } catch (error) {
      console.error('Error fetching topic stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTopicClick = (topic: string) => {
    navigate(`/topic/${encodeURIComponent(topic)}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading topics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">DSA Topics</h1>
          <p className="text-xl text-muted-foreground">
            Master each topic with curated problems and track your progress
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topicStats.map((topic) => {
            const IconComponent = topicIcons[topic.topic as keyof typeof topicIcons] || Code;
            const gradientColor = topicColors[topic.topic as keyof typeof topicColors] || 'from-gray-500 to-gray-600';
            const progressPercentage = topic.total > 0 ? Math.round((topic.solved / topic.total) * 100) : 0;
            
            return (
              <Card 
                key={topic.topic} 
                className="cursor-pointer hover:shadow-lg transition-shadow group"
                onClick={() => handleTopicClick(topic.topic)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-full bg-gradient-to-r ${gradientColor}`}>
                      <IconComponent className="h-6 w-6 text-white" />
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <CardTitle className="text-xl">{topic.topic}</CardTitle>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Progress</span>
                    <span>{topic.solved}/{topic.total} solved</span>
                  </div>
                  
                  <Progress value={progressPercentage} className="h-2" />
                  
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <Badge variant="secondary">{progressPercentage}% Complete</Badge>
                    <Badge variant="outline">{topic.attempted} Attempted</Badge>
                  </div>
                  
                  <div className="flex justify-between text-xs">
                    <div className="text-green-600">
                      <span className="font-medium">{topic.easy}</span> Easy
                    </div>
                    <div className="text-orange-600">
                      <span className="font-medium">{topic.medium}</span> Medium  
                    </div>
                    <div className="text-red-600">
                      <span className="font-medium">{topic.hard}</span> Hard
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full mt-4" 
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTopicClick(topic.topic);
                    }}
                  >
                    Practice Now
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Topics;