// frontend/src/components/auth/LogoutButton.tsx
'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/src/hooks/useAuth';

export const LogoutButton = () => {
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/login');
      router.refresh(); // Refresh to clear any cached data
    } catch (error) {
      console.error('Logout error:', error);
      // Even if there's an error, still redirect to login
      router.push('/login');
    }
  };

  return (
    <button
      onClick={handleLogout}
      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
    >
      Logout
    </button>
  );
};