// frontend/src/components/auth/ProtectedRoute.tsx
'use client';

import { ReactNode, useEffect } from 'react';
import { useAuth } from '@/src/hooks/useAuth';
import { useRouter } from 'next/navigation';

interface ProtectedRouteProps {
  children: ReactNode;
  fallbackUrl?: string; // URL to redirect to if not authenticated (default: '/login')
}

export const ProtectedRoute = ({
  children,
  fallbackUrl = '/login'
}: ProtectedRouteProps) => {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push(fallbackUrl);
    }
  }, [isAuthenticated, loading, router, fallbackUrl]);

  // Show nothing while checking authentication status
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // If authenticated, render the children
  if (isAuthenticated) {
    return <>{children}</>;
  }

  // If not authenticated and not redirecting, return null
  // (redirect effect should handle navigation)
  return null;
};