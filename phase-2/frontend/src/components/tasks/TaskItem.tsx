// frontend/src/components/tasks/TaskItem.tsx
'use client';

import { TrashIcon, CheckCircle } from 'lucide-react';

interface TaskItemProps {
  task: {
    id: string;
    title: string;
    description?: string;
    completed: boolean;
    created_at: string;
  };
  onToggle: () => void;
  onDelete: () => void;
}

export const TaskItem = ({ task, onToggle, onDelete }: TaskItemProps) => {
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return '';
    }
  };

  return (
    <li className="py-4 border-b border-gray-200 last:border-b-0">
      <div className="flex items-start">
        <button
          onClick={onToggle}
          className={`mt-1 flex-shrink-0 h-5 w-5 rounded-full border flex items-center justify-center ${
            task.completed
              ? 'bg-green-500 border-green-500 text-white'
              : 'border-gray-300 hover:border-blue-500'
          }`}
          aria-label={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
        >
          {task.completed && <CheckCircle className="h-4 w-4" />}
        </button>

        <div className="ml-3 flex-1 min-w-0">
          <div className="flex items-baseline">
            <p className={`text-base font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
              {task.title}
            </p>
            <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
              task.completed
                ? 'bg-green-100 text-green-800'
                : 'bg-blue-100 text-blue-800'
            }`}>
              {task.completed ? 'Completed' : 'Pending'}
            </span>
          </div>

          {task.description && (
            <p className={`mt-1 text-sm ${task.completed ? 'line-through text-gray-400' : 'text-gray-500'}`}>
              {task.description}
            </p>
          )}

          <p className="mt-1 text-xs text-gray-400">
            Created: {formatDate(task.created_at)}
          </p>
        </div>

        <button
          onClick={onDelete}
          className="inline-flex items-center p-1 border border-transparent rounded-full shadow-sm text-red-500 hover:text-red-700 focus:outline-none hover:bg-red-50"
          aria-label="Delete task"
        >
          <TrashIcon className="h-5 w-5" />
        </button>
      </div>
    </li>
  );
};