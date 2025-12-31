import { ReactNode, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: ReactNode;
}

interface AdminSession {
  id: string;
  email: string;
  role: string;
  loggedIn: boolean;
  timestamp: number;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      try {
        const sessionStr = localStorage.getItem('admin_session');
        if (!sessionStr) {
          setIsAuthenticated(false);
          setLoading(false);
          return;
        }

        const session: AdminSession = JSON.parse(sessionStr);
        
        // Check if session is valid (not expired - 24 hours)
        const sessionAge = Date.now() - session.timestamp;
        const maxAge = 24 * 60 * 60 * 1000; // 24 hours

        if (session.loggedIn && sessionAge < maxAge) {
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem('admin_session');
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Auth check error:', error);
        localStorage.removeItem('admin_session');
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center">
        <p className="text-cream/60">Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
};








