import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AccessibilityControls } from '@/components/AccessibilityControls';
import { BackButton } from '@/components/BackButton';
import { Badge } from '@/components/ui/badge';
import { Settings, User, Bell, Shield, HelpCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { t } from '@/lib/i18n';
import { type User as UserType } from '@shared/schema';

export default function SettingsPage() {
  const { user } = useAuth();
  const { language } = useLanguage();

  const handleLogout = () => {
    window.location.href = '/api/logout';
  };

  const handleDemoLogin = () => {
    // Demo credentials simulation - redirect to login with demo flag
    window.location.href = '/api/login?demo=true';
  };

  return (
    <div className="container mx-auto py-6 px-4 max-w-6xl">
      <BackButton />
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">
          {language === 'sw' ? 'Mipangilio na Ufikiaji' : 
           language === 'fr' ? 'Paramètres et Accessibilité' : 
           'Settings & Accessibility'}
        </h1>
        <p className="text-muted-foreground">
          Customize your WellnessAI experience and manage your account preferences.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Accessibility Controls */}
        <div className="md:col-span-1">
          <AccessibilityControls />
        </div>

        {/* Account Settings */}
        <Card data-testid="card-account-settings">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Account Settings
            </CardTitle>
            <CardDescription>
              Manage your account information and preferences.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {user ? (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <p className="text-sm text-muted-foreground" data-testid="text-user-email">
                    {(user as UserType).email || 'Not provided'}
                  </p>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Name</label>
                  <p className="text-sm text-muted-foreground" data-testid="text-user-name">
                    {(user as UserType).firstName} {(user as UserType).lastName || 'Not provided'}
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Account Type</label>
                  <Badge variant="outline" data-testid="badge-user-role">
                    {(user as UserType).role === 'hr_manager' ? 'HR Manager' : 'Individual User'}
                  </Badge>
                </div>

                <Button 
                  onClick={handleLogout} 
                  variant="outline" 
                  className="w-full"
                  data-testid="button-logout"
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Not currently signed in.
                </p>
                <div className="space-y-2">
                  <Button 
                    onClick={() => window.location.href = '/api/login'} 
                    className="w-full"
                    data-testid="button-login"
                  >
                    Sign In
                  </Button>
                  <Button 
                    onClick={handleDemoLogin}
                    variant="outline"
                    className="w-full"
                    data-testid="button-demo-login"
                  >
                    Try Demo Account
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card data-testid="card-notifications">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
            </CardTitle>
            <CardDescription>
              Configure how you receive wellness reminders and updates.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Daily Prompts</p>
                  <p className="text-xs text-muted-foreground">Receive daily journaling prompts</p>
                </div>
                <Badge variant="secondary">Enabled</Badge>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Wellness Reminders</p>
                  <p className="text-xs text-muted-foreground">Weekly progress check-ins</p>
                </div>
                <Badge variant="secondary">Enabled</Badge>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Emergency Alerts</p>
                  <p className="text-xs text-muted-foreground">Important safety notifications</p>
                </div>
                <Badge variant="default">Always On</Badge>
              </div>
            </div>
            
            <p className="text-xs text-muted-foreground">
              Notification preferences are simulated for hackathon demonstration.
            </p>
          </CardContent>
        </Card>

        {/* Privacy & Security */}
        <Card data-testid="card-privacy">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Privacy & Security
            </CardTitle>
            <CardDescription>
              Your data protection and privacy controls.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-green-600">✓ End-to-end encrypted</p>
                <p className="text-xs text-muted-foreground">All journal entries are encrypted</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-green-600">✓ Data stays local</p>
                <p className="text-xs text-muted-foreground">Compliant with African data laws</p>
              </div>

              <div>
                <p className="text-sm font-medium text-green-600">✓ Export ready</p>
                <p className="text-xs text-muted-foreground">Download your data anytime</p>
              </div>
            </div>

            <Button variant="outline" size="sm" className="w-full" data-testid="button-export-data">
              Export My Data
            </Button>
            
            <p className="text-xs text-muted-foreground">
              Privacy features are simulated for demonstration purposes.
            </p>
          </CardContent>
        </Card>

        {/* Help & Support */}
        <Card data-testid="card-help">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5" />
              Help & Support
            </CardTitle>
            <CardDescription>
              Get help and learn about platform features.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <Button variant="ghost" size="sm" className="w-full justify-start" data-testid="button-help-guide">
                📚 Platform Guide
              </Button>
              
              <Button variant="ghost" size="sm" className="w-full justify-start" data-testid="button-help-accessibility">
                ♿ Accessibility Features
              </Button>
              
              <Button variant="ghost" size="sm" className="w-full justify-start" data-testid="button-help-emergency">
                🆘 Emergency Resources
              </Button>
            </div>

            <div className="pt-2 border-t">
              <p className="text-xs text-muted-foreground mb-2">Demo Features:</p>
              <div className="space-y-1">
                <Badge variant="outline" className="text-xs">PWA Simulation</Badge>
                <Badge variant="outline" className="text-xs">Offline Support</Badge>
                <Badge variant="outline" className="text-xs">Multi-language</Badge>
                <Badge variant="outline" className="text-xs">High Contrast</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Demo Credentials */}
        <Card className="md:col-span-2 lg:col-span-1 border-blue-200 bg-blue-50/50 dark:bg-blue-900/10 dark:border-blue-800" data-testid="card-demo-credentials">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
              🎮 Demo Access
            </CardTitle>
            <CardDescription>
              Hackathon simulation features and demo credentials.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">Available Demo Accounts:</p>
              <div className="text-xs space-y-1 text-muted-foreground">
                <p>• Individual User (Faith): faith@demo.com</p>
                <p>• HR Manager (James): james@corp.demo</p>
                <p>• Counselor (Ngozi): ngozi@wellness.demo</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Simulated Features:</p>
              <div className="flex flex-wrap gap-1">
                <Badge variant="secondary" className="text-xs">AI Analysis</Badge>
                <Badge variant="secondary" className="text-xs">Multi-language</Badge>
                <Badge variant="secondary" className="text-xs">Corporate Dashboard</Badge>
                <Badge variant="secondary" className="text-xs">Emergency System</Badge>
              </div>
            </div>

            <p className="text-xs text-blue-600 dark:text-blue-400">
              All features are simulated for hackathon demonstration and showcase the platform's potential.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}