'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/src/hooks/useAuth';
import { LogoutButton } from '@/src/components/auth/LogoutButton';

export const Header = () => {
  const pathname = usePathname();
  const { isAuthenticated, user } = useAuth();

  // Don't show header on auth pages
  const isAuthPage = pathname === '/login' || pathname === '/signup';

  if (isAuthPage) {
    return null;
  }

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="shrink-0 flex items-center">
              <span className="text-xl font-bold text-blue-600">Todo Manager</span>
            </Link>
            <nav className="ml-6 flex space-x-4">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/dashboard/tasks"
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      pathname === '/dashboard/tasks'
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    My Tasks
                  </Link>
                  <Link
                    href="/chat"
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      pathname === '/chat'
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Chat
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      pathname === '/login'
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      pathname === '/signup'
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </nav>
          </div>
          <div className="flex items-center">
            {isAuthenticated && user && (
              <div className="flex items-center">
                <span className="mr-4 text-sm text-gray-700 hidden md:block">
                  Hello, {user.name || user.email}
                </span>
                <LogoutButton />
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};