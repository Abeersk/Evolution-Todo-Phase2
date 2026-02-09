// frontend/src/types/user.ts

export interface User {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
  is_active?: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  user?: User;
  access_token: string;
  refresh_token?: string;
}