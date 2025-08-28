import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Building, TrendingUp, Users, AlertTriangle, BarChart3, Heart } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { User } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function CorporateDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  // Check if user has HR manager role
  useEffect(() => {
    if (!authLoading && user && (user as User).role !== 'hr_manager') {
      toast({
        title: "Access Denied",
        description: "You need HR manager permissions to access this dashboard.",
        variant: "destructive",
      });
    }
  }, [user, authLoading, toast]);

  const { data: corporateStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/corporate/stats"],
    enabled: !!user && (user as User).role === 'hr_manager',
    retry: false,
  });

  const { data: moodTrends, isLoading: trendsLoading } = useQuery({
    queryKey: ["/api/corporate/mood-trends"],
    enabled: !!user && (user as User).role === 'hr_manager',
    retry: false,
  });

  if (authLoading || statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading corporate dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user || (user as User).role !== 'hr_manager') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h1 className="text-xl font-bold text-foreground mb-2">Access Denied</h1>
            <p className="text-muted-foreground">
              This dashboard is only available to HR managers.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Process department data for charts
  const departmentData = (corporateStats as any)?.departmentStats?.map((dept: any) => ({
    department: dept.department || 'Unknown',
    wellness: Math.round((dept.avgMood / 5) * 100),
    count: dept.count,
  })) || [];

  const engagementData = [
    { name: 'Active Users', value: (corporateStats as any)?.activeUsers || 0, color: 'hsl(158 64% 28%)' },
    { name: 'Inactive Users', value: ((corporateStats as any)?.totalUsers || 0) - ((corporateStats as any)?.activeUsers || 0), color: 'hsl(240 5.9% 90%)' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-muted/30 rounded-xl p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold flex items-center">
            <Building className="text-secondary mr-3" />
            Corporate Wellness Dashboard
          </h1>
          <Badge variant="secondary" className="bg-secondary/10 text-secondary">
            HR Manager View
          </Badge>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card className="bg-card border border-border">
            <CardHeader className="pb-3">
              <CardDescription>Employee Engagement</CardDescription>
              <div className="text-2xl font-bold text-primary">
                {Math.round((corporateStats as any)?.engagementRate || 0)}%
              </div>
              <Badge variant="secondary" className="text-accent w-fit">
                <TrendingUp className="h-3 w-3 mr-1" />
                +5% this month
              </Badge>
            </CardHeader>
          </Card>

          <Card className="bg-card border border-border">
            <CardHeader className="pb-3">
              <CardDescription>Stress Indicators</CardDescription>
              <div className="text-2xl font-bold text-secondary">Medium</div>
              <p className="text-sm text-muted-foreground">Stable trend</p>
            </CardHeader>
          </Card>

          <Card className="bg-card border border-border">
            <CardHeader className="pb-3">
              <CardDescription>Active Users</CardDescription>
              <div className="text-2xl font-bold text-accent">
                {(corporateStats as any)?.activeUsers || 0}/{(corporateStats as any)?.totalUsers || 0}
              </div>
              <p className="text-sm text-accent">
                {Math.round((corporateStats as any)?.engagementRate || 0)}% participation
              </p>
            </CardHeader>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Department Wellness Trends */}
          <Card className="bg-card border border-border">
            <CardHeader>
              <CardTitle>Department Wellness Trends</CardTitle>
            </CardHeader>
            <CardContent>
              {departmentData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={departmentData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="department" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value) => [`${value}%`, 'Wellness Score']}
                    />
                    <Bar dataKey="wellness" fill="hsl(158 64% 28%)" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No department data available</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Employee Engagement Breakdown */}
          <Card className="bg-card border border-border">
            <CardHeader>
              <CardTitle>Employee Engagement</CardTitle>
            </CardHeader>
            <CardContent>
              {engagementData[0].value > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={engagementData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {engagementData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [value, 'Users']} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No engagement data available</p>
                  </div>
                </div>
              )}
              
              <div className="mt-4 space-y-2">
                {engagementData.map((item, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div className="flex items-center">
                      <div 
                        className="w-3 h-3 rounded-full mr-2"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.name}</span>
                    </div>
                    <span className="font-medium">{item.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Insights */}
        <div className="mt-6">
          <Card className="bg-card border border-border">
            <CardHeader>
              <CardTitle>Recent Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="border-l-4 border-accent pl-3">
                  <p className="text-sm font-medium">Positive team collaboration trends</p>
                  <p className="text-xs text-muted-foreground">
                    Increased mention of teamwork across entries
                  </p>
                </div>
                <div className="border-l-4 border-secondary pl-3">
                  <p className="text-sm font-medium">Workload concerns detected</p>
                  <p className="text-xs text-muted-foreground">
                    Consider workload distribution review
                  </p>
                </div>
                <div className="border-l-4 border-primary pl-3">
                  <p className="text-sm font-medium">Strong mental health awareness</p>
                  <p className="text-xs text-muted-foreground">
                    Employees actively engaging with wellness tools
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
