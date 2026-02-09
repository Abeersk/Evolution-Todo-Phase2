// frontend/src/services/api-client.ts
import axios, { AxiosInstance, AxiosResponse, AxiosRequestConfig } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 60000, // Increased to 60 seconds for slow AI responses
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include JWT token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        // Only add authorization header for non-auth endpoints
        const isAuthEndpoint = config.url?.includes('/auth/');

        // Add logging to debug token presence
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        console.log(`Token present: ${!!token}, Is auth endpoint: ${isAuthEndpoint}`);

        if (token && !isAuthEndpoint) {
          config.headers.Authorization = `Bearer ${token}`;
          console.log(`Authorization header set: Bearer ${token.substring(0, 20)}...`);
        } else if (isAuthEndpoint) {
          console.log('Skipping authorization header for auth endpoint');
        } else if (!token) {
          console.log('No token available for non-auth endpoint');
        }

        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor to handle token expiration
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          // Attempt to refresh token
          try {
            const refreshResponse = await this.post('/api/v1/auth/refresh');
            if (refreshResponse.status === 200) {
              localStorage.setItem('access_token', refreshResponse.data.access_token);

              // Retry the original request with new token
              const originalRequest = error.config;
              originalRequest.headers.Authorization = `Bearer ${refreshResponse.data.access_token}`;
              return this.client(originalRequest);
            }
          } catch (refreshError) {
            // If refresh fails, clear tokens and let the error propagate
            // Don't force a hard redirect here - let the component handle it
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
          }
        }
        return Promise.reject(error);
      }
    );
  }

  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.get<T>(url, config);
  }

  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.post<T>(url, data, config);
  }

  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.put<T>(url, data, config);
  }

  patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.patch<T>(url, data, config);
  }

  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.delete<T>(url, config);
  }

  // Method to set token manually (for login/register)
  setToken(token: string) {
    localStorage.setItem('access_token', token);
  }

  // Method to remove token (for logout)
  removeToken() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  // Method to check if user is authenticated
  isAuthenticated(): boolean {
    const token = localStorage.getItem('access_token');
    if (!token) return false;

    try {
      // Decode token to check expiration
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expTime = payload.exp * 1000;
      const currentTime = Date.now();

      return expTime > currentTime;
    } catch (error) {
      return false;
    }
  }

  // Method to get user data from token
  getUserFromToken(): any | null {
    const token = localStorage.getItem('access_token');
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        id: payload.sub,
        email: payload.email,
        ...payload
      };
    } catch (error) {
      return null;
    }
  }
}

export const apiClient = new ApiClient();