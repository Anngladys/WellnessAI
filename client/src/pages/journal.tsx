import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookOpen, Search, Filter, Calendar, Sparkles, Save, Bot, Edit, Trash2, Eye } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { LanguageSelector } from "@/components/ui/language-selector";
import { MoodSelector } from "@/components/ui/mood-selector";
import { HelpModal } from "@/components/ui/help-modal";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { t, type Language } from "@/lib/i18n";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { JournalEntry, User } from "@shared/schema";
import { format } from "date-fns";

export default function Journal() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [language, setLanguage] = useState<Language>('en');
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [journalContent, setJournalContent] = useState("");
  const [selectedMood, setSelectedMood] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [isEditing, setIsEditing] = useState(false);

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

  // Queries
  const { data: journalEntries = [], isLoading: entriesLoading } = useQuery<JournalEntry[]>({
    queryKey: ["/api/journal/entries"],
    enabled: !!user,
  });

  const { data: dailyPrompt } = useQuery({
    queryKey: ["/api/prompts/daily", { language }],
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
      setIsEditing(false);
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

    createJournalMutation.mutate({
      content: journalContent,
      mood: selectedMood,
      language,
    });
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

    handleSaveEntry();
  };

  const handleEditEntry = (entry: JournalEntry) => {
    setSelectedEntry(entry);
    setJournalContent(entry.content);
    setSelectedMood(entry.mood);
    setIsEditing(true);
  };

  const handleViewEntry = (entry: JournalEntry) => {
    setSelectedEntry(entry);
    setIsEditing(false);
  };

  const handleNewEntry = () => {
    setSelectedEntry(null);
    setJournalContent("");
    setSelectedMood("");
    setIsEditing(false);
  };

  // Filter entries based on search term
  const filteredEntries = journalEntries.filter(entry =>
    entry.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (entry.aiSummaryFriendly && entry.aiSummaryFriendly.toLowerCase().includes(searchTerm.toLowerCase()))
  );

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
  const moodEmoji = {
    'very_sad': '😢',
    'sad': '😔',
    'neutral': '😐',
    'happy': '😊',
    'very_happy': '😄'
  };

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
                <Button variant="ghost" onClick={() => window.location.href = "/"} data-testid="nav-dashboard">
                  {t('dashboard', language)}
                </Button>
                <Button variant="ghost" className="text-primary font-medium bg-primary/10" data-testid="nav-journal">
                  {t('journal', language)}
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => {
                    toast({
                      title: "AI Insights Coming Soon",
                      description: "🔍 Advanced analytics and personalized wellness insights will be available soon!",
                    });
                  }}
                  data-testid="nav-insights"
                >
                  {t('insights', language)}
                </Button>
                {user?.role === 'hr_manager' && (
                  <Button variant="ghost" onClick={() => window.location.href = "/corporate"} data-testid="nav-corporate">
                    {t('corporate', language)}
                  </Button>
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar - Journal Entries List */}
          <div className="lg:col-span-1 space-y-6">
            {/* Search and Filter */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <BookOpen className="mr-2 h-5 w-5" />
                  {t('myJournalEntries', language)}
                </CardTitle>
                <div className="flex items-center space-x-2 mt-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder={t('searchEntries', language)}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                      data-testid="input-search-entries"
                    />
                  </div>
                  <Button
                    onClick={() => {
                      handleNewEntry();
                      toast({
                        title: "New Entry Started",
                        description: "✨ Ready to write! Share your thoughts and feelings.",
                      });
                    }}
                    size="sm"
                    className="bg-primary hover:bg-primary/90"
                    data-testid="button-new-entry"
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    {t('newEntry', language)}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {entriesLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                    </div>
                  ) : filteredEntries.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      {searchTerm ? 'No entries match your search' : 'No journal entries yet. Start writing!'}
                    </div>
                  ) : (
                    filteredEntries.map((entry) => (
                      <div
                        key={entry.id}
                        className={`p-3 rounded-lg border cursor-pointer transition-colors hover:bg-muted/50 ${
                          selectedEntry?.id === entry.id ? 'bg-primary/10 border-primary' : 'border-border'
                        }`}
                        onClick={() => handleViewEntry(entry)}
                        data-testid={`entry-item-${entry.id}`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="text-lg">
                              {moodEmoji[entry.mood as keyof typeof moodEmoji] || '😐'}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(entry.createdAt), 'MMM d, yyyy')}
                            </span>
                          </div>
                          {entry.aiSummaryFriendly && (
                            <Badge variant="secondary" className="bg-accent/10 text-accent">
                              <Sparkles className="h-3 w-3 mr-1" />
                              AI
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-foreground line-clamp-2">
                          {entry.content.substring(0, 100)}...
                        </p>
                        {entry.aiSummaryFriendly && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                            {entry.aiSummaryFriendly.substring(0, 80)}...
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Today's Prompt */}
            {dailyPrompt && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <div className="fas fa-lightbulb text-yellow-400 mr-2"></div>
                    {t('todaysPrompt', language)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                    <p className="text-sm italic text-muted-foreground mb-2">
                      "{language === 'sw' && dailyPrompt.promptSw ? dailyPrompt.promptSw :
                        language === 'fr' && dailyPrompt.promptFr ? dailyPrompt.promptFr :
                        dailyPrompt.promptEn || 'What small victory did you achieve today?'}"
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Available in: English, Kiswahili, Français
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Main Content - Journal Writing/Viewing Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Writing/Editing Interface */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Edit className="mr-2 h-5 w-5 text-primary" />
                    {selectedEntry && !isEditing ? 'Journal Entry' : 
                     isEditing ? 'Edit Entry' : t('writeThoughts', language)}
                  </div>
                  {selectedEntry && (
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setIsEditing(!isEditing)}
                        data-testid="button-toggle-edit"
                      >
                        {isEditing ? <Eye className="h-4 w-4" /> : <Edit className="h-4 w-4" />}
                        {isEditing ? 'View' : 'Edit'}
                      </Button>
                    </div>
                  )}
                </CardTitle>
                {selectedEntry && (
                  <CardDescription>
                    {format(new Date(selectedEntry.createdAt), 'EEEE, MMMM d, yyyy \'at\' h:mm a')}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                {selectedEntry && !isEditing ? (
                  // View Mode
                  <div className="space-y-4">
                    <div className="flex items-center space-x-4">
                      <Label>Mood:</Label>
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">
                          {moodEmoji[selectedEntry.mood as keyof typeof moodEmoji] || '😐'}
                        </span>
                        <span className="text-sm text-muted-foreground capitalize">
                          {selectedEntry.mood.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="bg-muted/30 rounded-lg p-4">
                      <p className="text-foreground whitespace-pre-wrap leading-relaxed">
                        {selectedEntry.content}
                      </p>
                    </div>
                  </div>
                ) : (
                  // Edit/New Entry Mode
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium mb-2 block">
                        {t('howFeeling', language)}
                      </Label>
                      <MoodSelector 
                        value={selectedMood} 
                        onValueChange={setSelectedMood}
                      />
                    </div>
                    
                    <div>
                      <Label className="text-sm font-medium mb-2 block">
                        Your thoughts:
                      </Label>
                      <Textarea 
                        value={journalContent}
                        onChange={(e) => setJournalContent(e.target.value)}
                        className="min-h-[300px] resize-none"
                        placeholder="Start writing about your day, your thoughts, or anything on your mind..."
                        data-testid="textarea-journal-content"
                      />
                    </div>
                    
                    <div className="flex space-x-3">
                      <Button 
                        onClick={handleSaveEntry}
                        disabled={createJournalMutation.isPending}
                        className="bg-primary hover:bg-primary/90"
                        data-testid="button-save-entry"
                      >
                        <Save className="mr-2 h-4 w-4" />
                        {createJournalMutation.isPending ? t('loading', language) : t('saveEntry', language)}
                      </Button>
                      <Button 
                        variant="secondary"
                        onClick={handleGetAISummary}
                        disabled={createJournalMutation.isPending}
                        className="bg-accent text-accent-foreground hover:bg-accent/90"
                        data-testid="button-get-ai-summary"
                      >
                        <Bot className="mr-2 h-4 w-4" />
                        {t('getAiSummary', language)}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* AI Summary */}
            {selectedEntry?.aiSummaryFriendly && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Sparkles className="text-accent mr-2" />
                    {t('aiWellnessSummary', language)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-accent/5 border border-accent/20 rounded-lg p-4">
                      <h5 className="font-medium text-accent mb-2">{t('friendlySummary', language)}:</h5>
                      <p className="text-sm text-muted-foreground">
                        {selectedEntry.aiSummaryFriendly}
                      </p>
                    </div>
                    
                    {selectedEntry.aiSummaryProfessional && (
                      <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                        <h5 className="font-medium text-primary mb-2">{t('professionalInsights', language)}:</h5>
                        <p className="text-sm text-muted-foreground">
                          {selectedEntry.aiSummaryProfessional}
                        </p>
                      </div>
                    )}
                    
                    {selectedEntry.aiSuggestions && (
                      <div className="bg-muted/50 rounded-lg p-4">
                        <h5 className="font-medium mb-2">{t('suggestions', language)}:</h5>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {(selectedEntry.aiSuggestions as string[]).map((suggestion, index) => (
                            <li key={index}>• {suggestion}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      <HelpModal 
        open={showHelpModal} 
        onOpenChange={setShowHelpModal}
        language={language}
      />
    </div>
  );
}
