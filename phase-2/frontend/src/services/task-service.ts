// frontend/src/services/task-service.ts
import { apiClient } from './api-client';
import { Task, CreateTaskData, UpdateTaskData, TaskApiResponse } from '@/src/types/task';

interface ApiResponse<T> {
  data?: T;
  error?: string;
  success: boolean;
}

export const taskService = {
  /**
   * Get all tasks for the authenticated user
   */
  async getTasks(): Promise<ApiResponse<Task[]>> {
    try {
      const response = await apiClient.get('/api/v1/tasks');

      if (response.status === 200) {
        // The backend returns an object with a 'tasks' property containing the array
        // Be defensive about the response structure
        let tasksArray: any[] = [];

        if (response.data && typeof response.data === 'object') {
          if (Array.isArray(response.data)) {
            // Direct array response (fallback)
            tasksArray = response.data;
          } else if (response.data.tasks !== undefined) {
            // Expected paginated response structure
            tasksArray = Array.isArray(response.data.tasks) ? response.data.tasks : [];
          } else {
            // Unexpected structure, default to empty array
            tasksArray = [];
          }
        }

        return {
          data: tasksArray.map(task => ({
            id: task.id,
            title: task.title,
            description: task.description,
            completed: task.completed,
            user_id: task.user_id,
            created_at: task.created_at,
            updated_at: task.updated_at,
          })),
          success: true,
        };
      } else {
        return {
          error: 'Failed to fetch tasks',
          success: false,
        };
      }
    } catch (error: any) {
      console.error('Get tasks error:', error);
      return {
        error: error.response?.data?.detail || error.message || 'Failed to fetch tasks',
        success: false,
      };
    }
  },

  /**
   * Create a new task
   */
  async createTask(taskData: CreateTaskData): Promise<ApiResponse<Task>> {
    try {
      const response = await apiClient.post<Task>('/api/v1/tasks', {
        title: taskData.title,
        description: taskData.description,
        completed: taskData.completed || false,
      });

      if (response.status === 201) {
        return {
          data: {
            id: response.data.id,
            title: response.data.title,
            description: response.data.description,
            completed: response.data.completed,
            user_id: response.data.user_id,
            created_at: response.data.created_at,
            updated_at: response.data.updated_at,
          },
          success: true,
        };
      } else {
        return {
          error: 'Failed to create task',
          success: false,
        };
      }
    } catch (error: any) {
      console.error('Create task error:', error);
      return {
        error: error.response?.data?.detail || error.message || 'Failed to create task',
        success: false,
      };
    }
  },

  /**
   * Update an existing task
   */
  async updateTask(id: string, taskData: UpdateTaskData): Promise<ApiResponse<Task>> {
    try {
      const response = await apiClient.put<Task>(`/api/v1/tasks/${id}`, {
        title: taskData.title,
        description: taskData.description,
        completed: taskData.completed,
      });

      if (response.status === 200) {
        return {
          data: {
            id: response.data.id,
            title: response.data.title,
            description: response.data.description,
            completed: response.data.completed,
            user_id: response.data.user_id,
            created_at: response.data.created_at,
            updated_at: response.data.updated_at,
          },
          success: true,
        };
      } else {
        return {
          error: 'Failed to update task',
          success: false,
        };
      }
    } catch (error: any) {
      console.error('Update task error:', error);
      return {
        error: error.response?.data?.detail || error.message || 'Failed to update task',
        success: false,
      };
    }
  },

  /**
   * Delete a task
   */
  async deleteTask(id: string): Promise<ApiResponse<null>> {
    try {
      const response = await apiClient.delete(`/api/v1/tasks/${id}`);

      if (response.status === 204) {
        return {
          success: true,
        };
      } else {
        return {
          error: 'Failed to delete task',
          success: false,
        };
      }
    } catch (error: any) {
      console.error('Delete task error:', error);
      return {
        error: error.response?.data?.detail || error.message || 'Failed to delete task',
        success: false,
      };
    }
  },

  /**
   * Toggle task completion status
   */
  async toggleTaskCompletion(id: string): Promise<ApiResponse<Task>> {
    try {
      const response = await apiClient.patch<Task>(`/api/v1/tasks/${id}/toggle-status`);

      if (response.status === 200) {
        return {
          data: {
            id: response.data.id,
            title: response.data.title,
            description: response.data.description,
            completed: response.data.completed,
            user_id: response.data.user_id,
            created_at: response.data.created_at,
            updated_at: response.data.updated_at,
          },
          success: true,
        };
      } else {
        return {
          error: 'Failed to toggle task completion',
          success: false,
        };
      }
    } catch (error: any) {
      console.error('Toggle task completion error:', error);
      return {
        error: error.response?.data?.detail || error.message || 'Failed to toggle task completion',
        success: false,
      };
    }
  },
};