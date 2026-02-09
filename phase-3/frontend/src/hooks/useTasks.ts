// frontend/src/hooks/useTasks.ts
import { useState, useEffect } from 'react';
import { Task, CreateTaskData, UpdateTaskData } from '@/src/types/task';
import { taskService } from '@/src/services/task-service';

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Load tasks on mount
  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await taskService.getTasks();

      if (result.success && result.data) {
        setTasks(result.data);
      } else {
        setError(result.error || 'Failed to load tasks');
      }
    } catch (err) {
      setError('An error occurred while loading tasks');
      console.error('Load tasks error:', err);
    } finally {
      setLoading(false);
    }
  };

  const createTask = async (taskData: CreateTaskData) => {
    setLoading(true);
    setError(null);

    try {
      const result = await taskService.createTask(taskData);

      if (result.success && result.data) {
        setTasks(prev => [...prev, result.data!]);
        return result.data;
      } else {
        setError(result.error || 'Failed to create task');
        throw new Error(result.error || 'Failed to create task');
      }
    } catch (err) {
      setError('An error occurred while creating task');
      console.error('Create task error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateTask = async (id: string, taskData: UpdateTaskData) => {
    setLoading(true);
    setError(null);

    try {
      const result = await taskService.updateTask(id, taskData);

      if (result.success && result.data) {
        setTasks(prev => prev.map(task => task.id === id ? result.data! : task));
        return result.data;
      } else {
        setError(result.error || 'Failed to update task');
        throw new Error(result.error || 'Failed to update task');
      }
    } catch (err) {
      setError('An error occurred while updating task');
      console.error('Update task error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteTask = async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const result = await taskService.deleteTask(id);

      if (result.success) {
        setTasks(prev => prev.filter(task => task.id !== id));
      } else {
        setError(result.error || 'Failed to delete task');
        throw new Error(result.error || 'Failed to delete task');
      }
    } catch (err) {
      setError('An error occurred while deleting task');
      console.error('Delete task error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const toggleTaskCompletion = async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const result = await taskService.toggleTaskCompletion(id);

      if (result.success && result.data) {
        setTasks(prev => prev.map(task =>
          task.id === id ? result.data! : task
        ));
        return result.data;
      } else {
        setError(result.error || 'Failed to toggle task completion');
        throw new Error(result.error || 'Failed to toggle task completion');
      }
    } catch (err) {
      setError('An error occurred while toggling task completion');
      console.error('Toggle task completion error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    tasks,
    loading,
    error,
    loadTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
  };
};