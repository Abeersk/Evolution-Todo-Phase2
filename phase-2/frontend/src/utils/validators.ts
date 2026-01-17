// frontend/src/utils/validators.ts
import { z } from 'zod';

// User registration validation schema
export const registerSchema = z.object({
  email: z.string()
    .min(1, { message: 'Email is required' })
    .email({ message: 'Must be a valid email' }),
  password: z.string()
    .min(8, { message: 'Password must be at least 8 characters' })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
      message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    }),
  name: z.string()
    .min(1, { message: 'Name is required' })
    .max(255, { message: 'Name must be less than 255 characters' }),
});

// User login validation schema
export const loginSchema = z.object({
  email: z.string()
    .min(1, { message: 'Email is required' })
    .email({ message: 'Must be a valid email' }),
  password: z.string()
    .min(8, { message: 'Password must be at least 8 characters' }),
});

// Task creation/validation schema
export const taskSchema = z.object({
  title: z.string()
    .min(1, { message: 'Title is required' })
    .max(255, { message: 'Title must be less than 255 characters' }),
  description: z.string()
    .max(1000, { message: 'Description must be less than 1000 characters' })
    .optional()
    .or(z.literal('')),
  completed: z.boolean().optional(),
});

// Task update schema (all fields optional for partial updates)
export const updateTaskSchema = z.object({
  title: z.string()
    .min(1, { message: 'Title is required' })
    .max(255, { message: 'Title must be less than 255 characters' })
    .optional(),
  description: z.string()
    .max(1000, { message: 'Description must be less than 1000 characters' })
    .optional()
    .or(z.literal('')),
  completed: z.boolean().optional(),
});

// Export types based on schemas
export type RegisterFormData = z.infer<typeof registerSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
export type TaskFormData = z.infer<typeof taskSchema>;
export type UpdateTaskFormData = z.infer<typeof updateTaskSchema>;