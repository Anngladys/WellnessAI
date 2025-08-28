import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { BookOpen, User, Building, Heart, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: 'individual' | 'hr_manager' | 'counselor';
  description: string;
}

const demoUsers: DemoUser[] = [
  {
    id: 'faith-demo',
    name: 'Faith Kiprotich',
    email: 'faith@demo.com',
    role: 'individual',
    description: 'University student in Nairobi, uses platform for personal wellness and multilingual journaling'
  },
  {
    id: 'james-demo', 
    name: 'James Ochieng',
    email: 'james@corp.demo',
    role: 'hr_manager',
    description: 'HR Manager at tech company in Lagos, manages corporate wellness dashboard',
    organizationId: 'org-demo-1'
  },
  {
    id: 'ngozi-demo',
    name: 'Dr. Ngozi Adebayo',
    email: 'ngozi@wellness.demo',
    role: 'counselor',
    description: 'Mental health professional in Accra, uses platform to support clients'
  }
];

export default function DemoLogin() {
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleLogin = async () => {
    if (!selectedUser) {
      toast({
        title: "Please select a demo user",
        description: "Choose from one of the available demo accounts.",
        variant: "destructive",
      });
      return;
    }

    if (password !== 'demo') {
      toast({
        title: "Incorrect password",
        description: "Use 'demo' as the password for all demo accounts.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const user = demoUsers.find(u => u.id === selectedUser);
      if (!user) return;

      // Simulate login API call
      const response = await fetch('/api/demo-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }),
      });

      if (response.ok) {
        toast({
          title: "Demo login successful!",
          description: `Welcome, ${user.name}`,
        });
        
        // Redirect to main app
        setTimeout(() => {
          window.location.href = '/';
        }, 1000);
      } else {
        throw new Error('Login failed');
      }
    } catch (error) {
      // Fallback - create client-side demo session
      const user = demoUsers.find(u => u.id === selectedUser);
      if (user) {
        // Store demo session in localStorage for now
        localStorage.setItem('demo-session', JSON.stringify({
          id: user.id,
          email: user.email,
          firstName: user.name.split(' ')[0],
          lastName: user.name.split(' ')[1] || '',
          role: user.role,
          profileImageUrl: null,
          isDemo: true
        }));

        toast({
          title: "Demo login successful!",
          description: `Welcome, ${user.name}`,
        });

        setTimeout(() => {
          window.location.href = '/';
        }, 1000);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getUserIcon = (role: string) => {
    switch (role) {
      case 'hr_manager': return <Building className="h-5 w-5" />;
      case 'counselor': return <Heart className="h-5 w-5" />;
      default: return <User className="h-5 w-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="flex items-center justify-center mb-4">
            <BookOpen className="h-8 w-8 text-primary mr-3" />
            <h1 className="text-2xl font-bold">WellnessAI</h1>
          </div>
          <h2 className="text-lg font-semibold mb-2">Demo Access</h2>
          <p className="text-sm text-muted-foreground">
            Experience the platform with pre-configured demo accounts
          </p>
        </div>

        {/* Demo Notice */}
        <Alert className="border-blue-200 bg-blue-50/50 dark:bg-blue-900/10" data-testid="alert-demo-notice">
          <Info className="h-4 w-4" />
          <AlertDescription>
            This is a hackathon simulation. Use any demo account with password: <strong>demo</strong>
          </AlertDescription>
        </Alert>

        {/* Login Form */}
        <Card data-testid="card-demo-login">
          <CardHeader>
            <CardTitle>Select Demo Account</CardTitle>
            <CardDescription>
              Choose from different user personas to explore various features
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="demo-user">Demo User</Label>
              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger data-testid="select-demo-user">
                  <SelectValue placeholder="Choose a demo account" />
                </SelectTrigger>
                <SelectContent>
                  {demoUsers.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      <div className="flex items-center gap-2">
                        {getUserIcon(user.role)}
                        <div>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {user.role === 'individual' ? 'Individual User' : 
                             user.role === 'hr_manager' ? 'HR Manager' : 'Counselor'}
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedUser && (
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  {demoUsers.find(u => u.id === selectedUser)?.description}
                </p>
              </div>
            )}

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter 'demo'"
                data-testid="input-password"
              />
            </div>

            <Button 
              onClick={handleLogin}
              className="w-full"
              disabled={isLoading}
              data-testid="button-demo-login"
            >
              {isLoading ? "Logging in..." : "Enter Demo"}
            </Button>
          </CardContent>
        </Card>

        {/* Demo Features */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Demo Features Available</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>✓ Multilingual Interface</div>
              <div>✓ AI Wellness Analysis</div>
              <div>✓ Journal Entry System</div>
              <div>✓ Mood Tracking</div>
              <div>✓ Corporate Dashboard</div>
              <div>✓ Emergency Help System</div>
              <div>✓ Accessibility Controls</div>
              <div>✓ Theme Switching</div>
            </div>
          </CardContent>
        </Card>

        {/* Back to Landing */}
        <div className="text-center">
          <Button 
            variant="ghost" 
            onClick={() => window.location.href = '/'}
            data-testid="button-back-landing"
          >
            ← Back to Landing Page
          </Button>
        </div>
      </div>
    </div>
  );
}