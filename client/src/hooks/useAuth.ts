import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

export function useAuth() {
  const [demoUser, setDemoUser] = useState<any>(null);
  
  // Check for demo session in localStorage
  useEffect(() => {
    const demoSession = localStorage.getItem('demo-session');
    if (demoSession) {
      try {
        const user = JSON.parse(demoSession);
        setDemoUser(user);
      } catch (error) {
        localStorage.removeItem('demo-session');
      }
    }
  }, []);

  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
    enabled: !demoUser, // Only query if not in demo mode
  });

  // Use demo user if available, otherwise use API user
  const currentUser = demoUser || user;
  const loading = !demoUser && isLoading;

  return {
    user: currentUser,
    isLoading: loading,
    isAuthenticated: !!currentUser,
  };
}
