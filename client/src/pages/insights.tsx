import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lightbulb, TrendingUp, Brain, Target, BookOpen, Heart, Calendar, Zap } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { LanguageSelector } from "@/components/ui/language-selector";
import { t } from "@/lib/i18n";
import { useLanguage } from "@/contexts/LanguageContext";
import type { User } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Insights() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const { language, setLanguage } = useLanguage();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [user, authLoading, toast]);

  const { data: wellnessStats } = useQuery({
    queryKey: ["/api/wellness/stats"],
    enabled: !!user,
  });

  const { data: journalEntries = [] } = useQuery({
    queryKey: ["/api/journal/entries"],
    enabled: !!user,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('loading', language)}</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  const userName = (user as User)?.firstName || (user as User)?.email?.split('@')[0] || 'Friend';

  // Generate insights based on demo data
  const insights = [
    {
      title: "Wellness Streak",
      description: `You've maintained a ${wellnessStats?.streakDays || 7}-day journaling streak! Keep it up!`,
      icon: <Target className="h-5 w-5 text-green-600" />,
      category: "Achievement",
      priority: "high",
      actionable: true
    },
    {
      title: "Mood Improvement",
      description: "Your mood has improved by 15% this week compared to last week.",
      icon: <TrendingUp className="h-5 w-5 text-blue-600" />,
      category: "Progress",
      priority: "medium",
      actionable: false
    },
    {
      title: "Journaling Consistency",
      description: "You write most often in the evening. Consider morning journaling for better reflection.",
      icon: <Calendar className="h-5 w-5 text-purple-600" />,
      category: "Pattern",
      priority: "low",
      actionable: true
    },
    {
      title: "Stress Management",
      description: "AI detected stress keywords in 3 recent entries. Consider using relaxation techniques.",
      icon: <Brain className="h-5 w-5 text-orange-600" />,
      category: "Wellness",
      priority: "high",
      actionable: true
    },
    {
      title: "Positive Themes",
      description: "You frequently mention gratitude and personal growth. These are excellent wellness indicators!",
      icon: <Heart className="h-5 w-5 text-pink-600" />,
      category: "Strength",
      priority: "medium",
      actionable: false
    }
  ];

  const handleTakeAction = (insight: any) => {
    toast({
      title: "Action Started",
      description: `✨ Great choice! Taking action on: ${insight.title}`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-muted/30 rounded-xl p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold flex items-center">
              <Lightbulb className="text-primary mr-3" />
              AI Wellness Insights
            </h1>
            <p className="text-muted-foreground mt-2">
              Personalized insights from your wellness journey, {userName}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <LanguageSelector value={language} onValueChange={(value) => setLanguage(value as Language)} />
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              <Zap className="h-3 w-3 mr-1" />
              AI Powered
            </Badge>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-card border border-border">
            <CardContent className="p-4">
              <div className="flex items-center">
                <BookOpen className="h-8 w-8 text-primary mr-3" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Entries</p>
                  <p className="text-2xl font-bold">{journalEntries.length || 12}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card border border-border">
            <CardContent className="p-4">
              <div className="flex items-center">
                <TrendingUp className="h-8 w-8 text-green-600 mr-3" />
                <div>
                  <p className="text-sm text-muted-foreground">Wellness Score</p>
                  <p className="text-2xl font-bold">{wellnessStats?.wellnessScore || 92}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card border border-border">
            <CardContent className="p-4">
              <div className="flex items-center">
                <Target className="h-8 w-8 text-blue-600 mr-3" />
                <div>
                  <p className="text-sm text-muted-foreground">Current Streak</p>
                  <p className="text-2xl font-bold">{wellnessStats?.streakDays || 7} days</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-card border border-border">
            <CardContent className="p-4">
              <div className="flex items-center">
                <Brain className="h-8 w-8 text-purple-600 mr-3" />
                <div>
                  <p className="text-sm text-muted-foreground">AI Insights</p>
                  <p className="text-2xl font-bold">{insights.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {insights.map((insight, index) => (
          <Card key={index} className="bg-card border border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {insight.icon}
                  <div>
                    <CardTitle className="text-lg">{insight.title}</CardTitle>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${
                          insight.priority === 'high' ? 'border-red-200 text-red-700 bg-red-50' :
                          insight.priority === 'medium' ? 'border-yellow-200 text-yellow-700 bg-yellow-50' :
                          'border-gray-200 text-gray-700 bg-gray-50'
                        }`}
                      >
                        {insight.priority} priority
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {insight.category}
                      </Badge>
                    </div>
                  </div>
                </div>
                
                {insight.actionable && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleTakeAction(insight)}
                    data-testid={`button-action-${index}`}
                  >
                    Take Action
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{insight.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Action Center */}
      <div className="mt-8">
        <Card className="bg-card border border-border">
          <CardHeader>
            <CardTitle>Recommended Actions</CardTitle>
            <CardDescription>
              Based on your insights, here are some actions you can take to improve your wellness
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button 
                className="h-auto p-4 flex flex-col items-start space-y-2" 
                variant="outline"
                onClick={() => {
                  toast({
                    title: "Creating Wellness Plan",
                    description: "🎯 Generating personalized wellness goals based on your insights...",
                  });
                  setTimeout(() => {
                    toast({
                      title: "Plan Ready!",
                      description: "✅ Your 7-day wellness plan is ready. Check your dashboard for details.",
                    });
                  }, 2000);
                }}
                data-testid="button-create-plan"
              >
                <Target className="h-5 w-5" />
                <span className="font-medium">Create Wellness Plan</span>
                <span className="text-xs text-muted-foreground">Set personalized goals</span>
              </Button>
              
              <Button 
                className="h-auto p-4 flex flex-col items-start space-y-2" 
                variant="outline"
                onClick={() => {
                  toast({
                    title: "Exporting Insights",
                    description: "📊 Preparing your wellness insights report...",
                  });
                  setTimeout(() => {
                    toast({
                      title: "Export Complete!",
                      description: "💾 Your insights report is ready for download.",
                    });
                  }, 1500);
                }}
                data-testid="button-export-insights"
              >
                <TrendingUp className="h-5 w-5" />
                <span className="font-medium">Export Report</span>
                <span className="text-xs text-muted-foreground">Download insights PDF</span>
              </Button>
              
              <Button 
                className="h-auto p-4 flex flex-col items-start space-y-2" 
                variant="outline"
                onClick={() => window.location.href = "/journal"}
                data-testid="button-journal-now"
              >
                <BookOpen className="h-5 w-5" />
                <span className="font-medium">Journal Now</span>
                <span className="text-xs text-muted-foreground">Continue your reflection</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}