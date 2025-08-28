import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { AccessibilityProvider } from "@/contexts/AccessibilityContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ResponsiveNavigation } from "@/components/ResponsiveNavigation";
import { PWAInstallPrompt } from "@/components/PWAInstallPrompt";
import Landing from "@/pages/landing";
import DemoLogin from "@/pages/demo-login";
import Dashboard from "@/pages/dashboard";
import Journal from "@/pages/journal";
import Insights from "@/pages/insights";
import CorporateDashboard from "@/pages/corporate-dashboard";
import HelpMeNow from "@/pages/help-me-now";
import SettingsPage from "@/pages/settings";
import ProfilePage from "@/pages/profile";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      <Route path="/demo-login" component={DemoLogin} />
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/">
            <div className="min-h-screen bg-background">
              <ResponsiveNavigation />
              <main>
                <Dashboard />
              </main>
            </div>
          </Route>
          <Route path="/journal">
            <div className="min-h-screen bg-background">
              <ResponsiveNavigation />
              <main>
                <Journal />
              </main>
            </div>
          </Route>
          <Route path="/insights">
            <div className="min-h-screen bg-background">
              <ResponsiveNavigation />
              <main>
                <Insights />
              </main>
            </div>
          </Route>
          <Route path="/corporate">
            <div className="min-h-screen bg-background">
              <ResponsiveNavigation />
              <main>
                <CorporateDashboard />
              </main>
            </div>
          </Route>
          <Route path="/help">
            <div className="min-h-screen bg-background">
              <ResponsiveNavigation />
              <main>
                <HelpMeNow />
              </main>
            </div>
          </Route>
          <Route path="/settings">
            <div className="min-h-screen bg-background">
              <ResponsiveNavigation />
              <main>
                <SettingsPage />
              </main>
            </div>
          </Route>
          <Route path="/profile">
            <div className="min-h-screen bg-background">
              <ResponsiveNavigation />
              <main>
                <ProfilePage />
              </main>
            </div>
          </Route>
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AccessibilityProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
            <PWAInstallPrompt />
          </TooltipProvider>
        </AccessibilityProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
