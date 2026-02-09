// frontend/app/dashboard/tasks/page.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/src/hooks/useAuth';
import { useTasks } from '@/src/hooks/useTasks';
import { TaskList } from '@/src/components/tasks/TaskList';
import { TaskForm } from '@/src/components/tasks/TaskForm';
import { ProtectedRoute } from '@/src/components/auth/ProtectedRoute';

export default function TasksDashboardPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const {
    tasks,
    loading: tasksLoading,
    error,
    createTask,
    toggleTaskCompletion,
    deleteTask
  } = useTasks();
  const router = useRouter();

  // If auth is loading, show loading indicator
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // If not authenticated, don't render anything (ProtectedRoute will handle redirect)
  if (!isAuthenticated) {
    return null;
  }

  const handleCreateTask = async (formData: any) => {
    try {
      await createTask(formData);
    } catch (err) {
      console.error('Failed to create task:', err);
    }
  };

  const handleToggleTask = async (id: string) => {
    try {
      await toggleTaskCompletion(id);
    } catch (err) {
      console.error('Failed to toggle task:', err);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await deleteTask(id);
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  return (
    <ProtectedRoute fallbackUrl="/login">
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">My Tasks</h1>
            <p className="mt-2 text-gray-600">Manage your tasks efficiently and stay organized</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Task List</h2>

                {error && (
                  <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-red-700">{error}</p>
                      </div>
                    </div>
                  </div>
                )}

                <TaskList
                  tasks={tasks}
                  onToggle={handleToggleTask}
                  onDelete={handleDeleteTask}
                  loading={tasksLoading}
                />
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white shadow rounded-lg p-6 sticky top-8">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Create New Task</h2>
                <TaskForm onSubmit={handleCreateTask} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}