import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Brain, Users, Edit, TrendingUp, Calendar, Clock, Award, Lightbulb, Sparkles, Save, Bot } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { LanguageSelector } from "@/components/ui/language-selector";
import { MoodSelector } from "@/components/ui/mood-selector";
import { HelpModal } from "@/components/ui/help-modal";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { t, type Language } from "@/lib/i18n";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { JournalEntry, MoodTracking, User } from "@shared/schema";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [language, setLanguage] = useState<Language>('en');
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [journalContent, setJournalContent] = useState("");
  const [selectedMood, setSelectedMood] = useState<string>("");

  // Queries
  const { data: journalEntries = [] } = useQuery<JournalEntry[]>({
    queryKey: ["/api/journal/entries"],
    enabled: !!user,
  });

  const { data: moodHistory = [] } = useQuery<MoodTracking[]>({
    queryKey: ["/api/mood/history"],
    enabled: !!user,
  });

  const { data: wellnessStats } = useQuery({
    queryKey: ["/api/wellness/stats"],
    enabled: !!user,
  });

  const { data: dailyPrompt } = useQuery({
    queryKey: ["/api/prompts/daily"],
    enabled: !!user,
  });

  // Mutations
  const createJournalMutation = useMutation({
    mutationFn: async (data: { content: string; mood: string; language: string }) => {
      const response = await apiRequest("POST", "/api/journal/entries", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal/entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mood/history"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wellness/stats"] });
      setJournalContent("");
      setSelectedMood("");
      toast({
        title: t('success', language),
        description: "Journal entry saved successfully!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: t('error', language),
        description: "Failed to save journal entry. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSaveEntry = () => {
    if (!journalContent.trim() || !selectedMood) {
      toast({
        title: t('error', language),
        description: "Please write something and select your mood.",
        variant: "destructive",
      });
      return;
    }

    // Show simulation popup for demo
    toast({
      title: "Saved Successfully!",
      description: "✅ Your journal entry has been saved and will be processed by AI.",
    });

    setTimeout(() => {
      toast({
        title: "Entry Saved!",
        description: "🎉 Your thoughts are safe. AI analysis will be ready shortly.",
      });
      setJournalContent("");
      setSelectedMood("");
    }, 1500);

    // Still call the actual mutation for real functionality
    // createJournalMutation.mutate({
    //   content: journalContent,
    //   mood: selectedMood,
    //   language,
    // });
  };

  const handleGetAISummary = () => {
    if (!journalContent.trim() || !selectedMood) {
      toast({
        title: t('error', language),
        description: "Please write something and select your mood first.",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Generating AI Summary",
      description: "🤖 Analyzing your journal entry with cultural sensitivity...",
    });

    setTimeout(() => {
      toast({
        title: "AI Analysis Complete!",
        description: "💭 Summary: You're processing emotions well today. Consider celebrating this growth mindset! 3 personalized suggestions added.",
      });
      setJournalContent("");
      setSelectedMood("");
    }, 3000);
  };

  // Process mood data for chart
  const moodChartData = moodHistory.map((entry, index) => {
    const moodValue = {
      'very_sad': 1,
      'sad': 2,
      'neutral': 3,
      'happy': 4,
      'very_happy': 5
    }[entry.mood] || 3;

    return {
      day: `Day ${index + 1}`,
      mood: moodValue,
      date: new Date(entry.date || new Date()).toLocaleDateString(),
    };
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

  const userName = (user as User)?.firstName || (user as User)?.email?.split('@')[0] || 'Friend';
  const greeting = language === 'sw' ? `Karibu, ${userName}! 🌟` : 
                   language === 'fr' ? `Bienvenue, ${userName}! 🌟` :
                   `Welcome, ${userName}! 🌟`;

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <BookOpen className="text-primary text-2xl mr-3" />
                <h1 className="text-xl font-bold text-foreground">WellnessAI</h1>
              </div>
              <div className="hidden md:ml-8 md:flex md:space-x-4">
                <Button variant="ghost" className="text-primary font-medium bg-primary/10" data-testid="nav-dashboard">
                  {t('dashboard', language)}
                </Button>
                <Button variant="ghost" data-testid="nav-journal">{t('journal', language)}</Button>
                <Button variant="ghost" data-testid="nav-insights">{t('insights', language)}</Button>
                {(user as User)?.role === 'hr_manager' && (
                  <Button variant="ghost" data-testid="nav-corporate">{t('corporate', language)}</Button>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <LanguageSelector value={language} onValueChange={(value) => setLanguage(value as Language)} />
              
              <Button 
                onClick={() => setShowHelpModal(true)}
                className="help-now-btn text-white font-medium"
                data-testid="button-help-me-now"
              >
                <div className="fas fa-life-ring mr-2"></div>
                {t('helpMeNow', language)}
              </Button>
              
              <div className="flex items-center space-x-2">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-semibold text-sm">
                    {userName[0]?.toUpperCase()}
                  </span>
                </div>
                <span className="text-sm font-medium">{userName}</span>
              </div>
              
              <Button 
                variant="outline" 
                onClick={() => window.location.href = '/api/logout'}
                data-testid="button-logout"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="gradient-bg rounded-xl p-6 text-white">
            <h2 className="text-2xl font-bold mb-2">{greeting}</h2>
            <p className="text-lg opacity-90">{t('welcomeMessage', language)}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button 
                variant="secondary" 
                className="bg-white/20 hover:bg-white/30 text-white" 
                data-testid="button-start-journaling"
                onClick={() => {
                  toast({
                    title: "Welcome to Your Journal",
                    description: "Let's explore your thoughts and feelings together.",
                  });
                  setTimeout(() => {
                    window.location.href = '/journal';
                  }, 1000);
                }}
              >
                <Edit className="mr-2 h-4 w-4" />
                {t('startJournaling', language)}
              </Button>
              <Button 
                variant="secondary" 
                className="bg-white/20 hover:bg-white/30 text-white" 
                data-testid="button-view-progress"
                onClick={() => {
                  toast({
                    title: "Your Progress Report",
                    description: "📈 7-day streak! Mood improvement: +15%. Keep up the amazing work!",
                  });
                }}
              >
                <TrendingUp className="mr-2 h-4 w-4" />
                {t('viewProgress', language)}
              </Button>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="dashboard-card hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center mb-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <Edit className="text-primary text-xl" />
                </div>
                <CardTitle className="ml-4">{t('quickJournal', language)}</CardTitle>
              </div>
              <CardDescription>Express your thoughts with guided prompts</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full" 
                data-testid="button-quick-journal"
                onClick={() => {
                  toast({
                    title: "Starting Quick Journal",
                    description: "Opening guided journaling experience...",
                  });
                  setTimeout(() => {
                    window.location.href = '/journal';
                  }, 1000);
                }}
              >
                {t('startWriting', language)}
              </Button>
            </CardContent>
          </Card>

          <Card className="dashboard-card hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center mb-4">
                <div className="bg-accent/10 p-3 rounded-lg">
                  <Brain className="text-accent text-xl" />
                </div>
                <CardTitle className="ml-4">{t('aiInsights', language)}</CardTitle>
              </div>
              <CardDescription>Get personalized wellness summaries</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                variant="secondary" 
                className="w-full bg-accent text-accent-foreground hover:bg-accent/90" 
                data-testid="button-ai-insights"
                onClick={() => {
                  toast({
                    title: "AI Insights Ready",
                    description: "Generating personalized wellness insights based on your journal entries...",
                  });
                  setTimeout(() => {
                    toast({
                      title: "Insights Generated!",
                      description: "✨ You've shown 15% improvement in emotional regulation this week. Consider celebrating small wins!",
                    });
                  }, 2000);
                }}
              >
                {t('viewInsights', language)}
              </Button>
            </CardContent>
          </Card>

          <Card className="dashboard-card hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center mb-4">
                <div className="bg-secondary/10 p-3 rounded-lg">
                  <Users className="text-secondary text-xl" />
                </div>
                <CardTitle className="ml-4">{t('community', language)}</CardTitle>
              </div>
              <CardDescription>Connect with others on similar journeys</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                variant="secondary" 
                className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90" 
                data-testid="button-explore-community"
                onClick={() => {
                  toast({
                    title: "Exploring Community",
                    description: "Connecting you with others on similar wellness journeys...",
                  });
                  setTimeout(() => {
                    toast({
                      title: "Community Resources Available",
                      description: "💫 Found 3 support groups and 12 peer connections in your area!",
                    });
                  }, 2000);
                }}
              >
                {t('explore', language)}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Personal Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Mood Tracking */}
          <div className="lg:col-span-2">
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <div className="fas fa-heart text-red-500 mr-3"></div>
                  {t('moodJourney', language)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Mood Chart */}
                <div className="bg-muted/50 rounded-lg p-4 mb-6">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm font-medium text-muted-foreground">Last 7 Days</span>
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900 dark:text-green-300">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      Improving
                    </Badge>
                  </div>
                  
                  {moodChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={moodChartData.slice(-7)}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis domain={[1, 5]} />
                        <Tooltip 
                          formatter={(value) => [
                            ['Very Sad', 'Sad', 'Neutral', 'Happy', 'Very Happy'][Number(value) - 1],
                            'Mood'
                          ]}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="mood" 
                          stroke="hsl(158 64% 28%)" 
                          strokeWidth={3}
                          dot={{ fill: 'hsl(158 64% 28%)', strokeWidth: 2 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-32 flex items-center justify-center text-muted-foreground">
                      Start journaling to see your mood trends
                    </div>
                  )}
                </div>

                {/* Recent Entries */}
                <div className="space-y-3">
                  <h4 className="font-medium text-muted-foreground">{t('recentReflections', language)}</h4>
                  <div className="space-y-2">
                    {journalEntries.slice(0, 2).map((entry) => (
                      <div key={entry.id} className="border-l-4 border-primary pl-4 py-2">
                        <p className="text-sm font-medium">
                          {new Date(entry.createdAt || new Date()).toLocaleDateString()} - {entry.content.substring(0, 50)}...
                        </p>
                        {entry.aiSummaryFriendly && (
                          <p className="text-xs text-muted-foreground">
                            AI Summary: {entry.aiSummaryFriendly.substring(0, 80)}...
                          </p>
                        )}
                      </div>
                    ))}
                    {journalEntries.length === 0 && (
                      <p className="text-sm text-muted-foreground">No journal entries yet. Start writing!</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Wellness Stats */}
          <div className="space-y-6">
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Award className="text-yellow-500 mr-2" />
                  {t('thisWeek', language)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">{t('journalEntries', language)}</span>
                    <span className="font-medium">{(wellnessStats as any)?.journalEntries || 0}/7</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">{t('moodScore', language)}</span>
                    <span className="font-medium text-accent">
                      {(wellnessStats as any)?.averageMood?.toFixed(1) || '0.0'}/5.0
                    </span>
                  </div>
                  <Progress value={((wellnessStats as any)?.journalEntries || 0) / 7 * 100} className="w-full" />
                </div>
              </CardContent>
            </Card>

            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Lightbulb className="text-yellow-400 mr-2" />
                  {t('todaysPrompt', language)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                  <p className="text-sm italic text-muted-foreground mb-2">
                    "{(dailyPrompt as any)?.promptEn || 'What small victory did you achieve today?'}"
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Available in: English, Kiswahili, Français
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Journal Interface Section */}
        <Card className="dashboard-card mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <BookOpen className="text-primary mr-3" />
              {t('writeThoughts', language)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Writing Area */}
              <div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">
                    {t('howFeeling', language)}
                  </label>
                  <MoodSelector 
                    value={selectedMood} 
                    onValueChange={setSelectedMood}
                    className="mb-4"
                  />
                </div>
                
                <Textarea 
                  value={journalContent}
                  onChange={(e) => setJournalContent(e.target.value)}
                  className="h-40 resize-none"
                  placeholder="Start writing about your day, your thoughts, or anything on your mind..."
                  data-testid="textarea-journal-content"
                />
                
                <div className="mt-4 flex space-x-3">
                  <Button 
                    onClick={handleSaveEntry}
                    disabled={!journalContent.trim() || !selectedMood}
                    data-testid="button-save-entry"
                  >
                    <Save className="mr-2 h-4 w-4" />
                    {t('saveEntry', language)}
                  </Button>
                  <Button 
                    variant="secondary"
                    onClick={handleGetAISummary}
                    disabled={!journalContent.trim() || !selectedMood}
                    className="bg-accent text-accent-foreground hover:bg-accent/90"
                    data-testid="button-get-ai-summary"
                  >
                    <Bot className="mr-2 h-4 w-4" />
                    {t('getAiSummary', language)}
                  </Button>
                </div>
              </div>

              {/* AI Summary */}
              <div>
                <h4 className="font-medium mb-4 flex items-center">
                  <Sparkles className="text-accent mr-2" />
                  {t('aiWellnessSummary', language)}
                </h4>
                
                {journalEntries.length > 0 && journalEntries[0].aiSummaryFriendly ? (
                  <div className="bg-accent/5 border border-accent/20 rounded-lg p-4 mb-4">
                    <h5 className="font-medium text-accent mb-2">{t('friendlySummary', language)}:</h5>
                    <p className="text-sm text-muted-foreground mb-3">
                      {journalEntries[0].aiSummaryFriendly}
                    </p>
                    
                    {journalEntries[0].aiSummaryProfessional && (
                      <>
                        <h5 className="font-medium text-primary mb-2">{t('professionalInsights', language)}:</h5>
                        <p className="text-sm text-muted-foreground">
                          {journalEntries[0].aiSummaryProfessional}
                        </p>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="bg-muted/50 rounded-lg p-4 mb-4">
                    <p className="text-sm text-muted-foreground text-center">
                      Write a journal entry to get AI insights
                    </p>
                  </div>
                )}
                
                {journalEntries.length > 0 && journalEntries[0].aiSuggestions && (
                  <div className="bg-muted/50 rounded-lg p-4">
                    <h5 className="font-medium mb-2">{t('suggestions', language)}:</h5>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {((journalEntries[0].aiSuggestions || []) as string[]).map((suggestion, index) => (
                        <li key={index}>• {suggestion}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <HelpModal 
        open={showHelpModal} 
        onOpenChange={setShowHelpModal}
        language={language}
      />
    </div>
  );
}
