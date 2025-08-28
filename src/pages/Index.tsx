import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuth } from '@/hooks/useAuth';
import { Trophy, BookOpen, Target, Users, TrendingUp, Code2, Brain, Database, LogOut, BarChart3 } from "lucide-react";

const Index = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const dsaTopics = [
    { name: "Arrays", problems: 75, solved: 45, color: "bg-blue-500" },
    { name: "Strings", problems: 60, solved: 32, color: "bg-green-500" },
    { name: "Linked Lists", problems: 40, solved: 28, color: "bg-purple-500" },
    { name: "Trees", problems: 65, solved: 22, color: "bg-orange-500" },
    { name: "Graphs", problems: 50, solved: 15, color: "bg-red-500" },
    { name: "Dynamic Programming", problems: 80, solved: 8, color: "bg-pink-500" },
    { name: "Sorting", problems: 35, solved: 30, color: "bg-cyan-500" },
    { name: "Searching", problems: 30, solved: 25, color: "bg-yellow-500" }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <nav className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Code2 className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">DSA Tracker</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Dashboard
                </Button>
                <Button variant="ghost" size="sm" onClick={() => navigate('/topics')}>
                  <BookOpen className="h-4 w-4 mr-2" />
                  Topics
                </Button>
                <Button variant="ghost" size="sm" onClick={() => signOut()}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              </>
            ) : (
              <Button onClick={() => navigate('/auth')}>Sign In</Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-12 px-4 text-center bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-5xl font-bold mb-6">Master Data Structures & Algorithms</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Track your progress, solve curated problems, and ace your coding interviews with our comprehensive DSA platform.
          </p>
          
          <div className="flex justify-center space-x-4 mb-12">
            {user ? (
              <>
                <Button size="lg" className="px-8" onClick={() => navigate('/topics')}>
                  <Target className="h-5 w-5 mr-2" />
                  Continue Learning
                </Button>
                <Button variant="outline" size="lg" className="px-8" onClick={() => navigate('/dashboard')}>
                  <BarChart3 className="h-5 w-5 mr-2" />
                  View Dashboard
                </Button>
              </>
            ) : (
              <>
                <Button size="lg" className="px-8" onClick={() => navigate('/auth')}>
                  <Target className="h-5 w-5 mr-2" />
                  Start Learning
                </Button>
                <Button variant="outline" size="lg" className="px-8" onClick={() => navigate('/auth')}>
                  <BookOpen className="h-5 w-5 mr-2" />
                  View Topics
                </Button>
              </>
            )}
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card className="p-6 text-center">
              <Database className="h-8 w-8 mx-auto mb-2 text-primary" />
              <h3 className="text-2xl font-bold">500+</h3>
              <p className="text-muted-foreground">Curated Problems</p>
            </Card>
            <Card className="p-6 text-center">
              <Brain className="h-8 w-8 mx-auto mb-2 text-primary" />
              <h3 className="text-2xl font-bold">12</h3>
              <p className="text-muted-foreground">DSA Topics</p>
            </Card>
            <Card className="p-6 text-center">
              <TrendingUp className="h-8 w-8 mx-auto mb-2 text-primary" />
              <h3 className="text-2xl font-bold">85%</h3>
              <p className="text-muted-foreground">Success Rate</p>
            </Card>
            <Card className="p-6 text-center">
              <Users className="h-8 w-8 mx-auto mb-2 text-primary" />
              <h3 className="text-2xl font-bold">10K+</h3>
              <p className="text-muted-foreground">Active Users</p>
            </Card>
          </div>
        </div>
      </section>

      {/* DSA Topics Grid */}
      <section className="py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <h3 className="text-3xl font-bold text-center mb-8">Practice by Topics</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {dsaTopics.map((topic, index) => {
              const progressPercentage = Math.round((topic.solved / topic.problems) * 100);
              return (
                <Card key={index} className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold">{topic.name}</h4>
                    <div className={`w-3 h-3 rounded-full ${topic.color}`}></div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Progress</span>
                      <span>{topic.solved}/{topic.problems}</span>
                    </div>
                    <Progress value={progressPercentage} className="h-2" />
                    <Badge variant="secondary" className="text-xs">
                      {progressPercentage}% Complete
                    </Badge>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 px-4 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <h3 className="text-3xl font-bold text-center mb-12">Why Choose DSA Tracker?</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="h-8 w-8 text-primary" />
              </div>
              <h4 className="text-xl font-semibold mb-3">Curated Problems</h4>
              <p className="text-muted-foreground">
                Hand-picked problems from LeetCode, GeeksforGeeks, and other top platforms with video tutorials.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-primary" />
              </div>
              <h4 className="text-xl font-semibold mb-3">Progress Tracking</h4>
              <p className="text-muted-foreground">
                Visual dashboards to track your progress, streaks, and identify areas for improvement.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="h-8 w-8 text-primary" />
              </div>
              <h4 className="text-xl font-semibold mb-3">Gamification</h4>
              <p className="text-muted-foreground">
                Earn badges, compete on leaderboards, and maintain solving streaks to stay motivated.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="container mx-auto text-center">
          <p className="text-muted-foreground">&copy; 2024 DSA Tracker. Built with Lovable.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
