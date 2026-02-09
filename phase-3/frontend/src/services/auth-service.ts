// frontend/src/services/auth-service.ts
import { apiClient } from './api-client';

interface User {
  id: string;
  email: string;
  name: string;
  created_at: string;
  updated_at: string;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterCredentials extends LoginCredentials {
  name: string;
}

interface LoginResponse {
  success: boolean;
  message?: string;
  user?: User;
  access_token?: string;
  refresh_token?: string;
}

interface RegisterResponse {
  success: boolean;
  message?: string;
  user?: User;
  access_token?: string;
  refresh_token?: string;
}

interface RefreshTokenResponse {
  success: boolean;
  message?: string;
  access_token?: string;
  token_type?: string;
  expires_at?: string;
}

export const authService = {
  /**
   * Register a new user
   */
  async register(credentials: RegisterCredentials): Promise<RegisterResponse> {
    try {
      const response = await apiClient.post('/api/v1/auth/register', {
        email: credentials.email,
        password: credentials.password,
        name: credentials.name,
      });

      if (response.status === 201 || response.status === 200) {
        // Registration successful, now login to get the token
        const loginResponse = await apiClient.post('/api/v1/auth/login', {
          email: credentials.email,
          password: credentials.password,
        });

        if (loginResponse.status === 200 && loginResponse.data.access_token) {
          // Set tokens in API client FIRST before calling profile
          apiClient.setToken(loginResponse.data.access_token);

          // Wait a moment to ensure token is properly set in the client
          await new Promise(resolve => setTimeout(resolve, 10));

          // Fetch user profile to get complete user information including name
          // Catch profile fetch errors to prevent registration failure
          let userProfile: User | null = null;
          try {
            const profileResponse = await apiClient.get('/api/v1/auth/profile');
            if (profileResponse.status === 200) {
              userProfile = {
                id: profileResponse.data.id,
                email: profileResponse.data.email,
                name: profileResponse.data.name || credentials.name, // Use name from profile or fallback to provided name
                created_at: profileResponse.data.created_at,
                updated_at: profileResponse.data.updated_at,
              };
            }
          } catch (profileError) {
            console.warn('Profile fetch failed during registration, using fallback:', profileError);
            // Continue registration process even if profile fetch fails
            userProfile = {
              id: response.data.user_id || '', // Use the user_id from registration response
              email: credentials.email,
              name: credentials.name,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            };
          }

          return {
            success: true,
            user: userProfile || undefined,
            access_token: loginResponse.data.access_token,
          };
        } else {
          return {
            success: false,
            message: 'Registration successful but login failed',
          };
        }
      } else {
        return {
          success: false,
          message: 'Registration failed',
        };
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: error.response?.data?.detail || error.message || 'Registration failed',
      };
    }
  },

  /**
   * Login user
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      // Ensure credentials exist before accessing them
      if (!credentials?.email || !credentials?.password) {
        return {
          success: false,
          message: 'Email and password are required',
        };
      }

      // Ensure only valid email/password are sent
      const loginPayload = {
        email: typeof credentials.email === 'string' ? credentials.email.trim() : credentials.email,
        password: credentials.password
      };

      const response = await apiClient.post('/api/v1/auth/login', loginPayload);

      if (response.status === 200) {
        // Verify response contains required fields before proceeding
        if (!response.data.access_token) {
          return {
            success: false,
            message: 'Login response missing access token',
          };
        }

        // Set tokens in API client immediately
        apiClient.setToken(response.data.access_token);

        // Fetch user profile to get complete user information including name
        // Catch profile fetch errors to prevent login failure
        let userProfile: User | null;
        try {
          const profileResponse = await apiClient.get('/api/v1/auth/profile');
          if (profileResponse.status === 200) {
            userProfile = {
              id: profileResponse.data.id,
              email: profileResponse.data.email,
              name: profileResponse.data.name || '', // Include name from profile
              created_at: profileResponse.data.created_at,
              updated_at: profileResponse.data.updated_at,
            };
          } else {
            // If profile response is not 200, use fallback
            userProfile = {
              id: '', // Will be fetched from token or next profile call
              email: credentials.email,
              name: '', // Will be fetched later
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            };
          }
        } catch (profileError) {
          console.warn('Profile fetch failed, using minimal user data:', profileError);
          // Continue login process even if profile fetch fails
          userProfile = {
            id: '', // Will be fetched from token or next profile call
            email: credentials.email,
            name: '', // Will be fetched later
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
        }

        return {
          success: true,
          user: userProfile || undefined,
          access_token: response.data.access_token,
          refresh_token: response.data.refresh_token || undefined,
        };
      } else {
        return {
          success: false,
          message: 'Login failed',
        };
      }
    } catch (error: any) {
      console.error('Login error:', error);
      // Handle 422 validation errors properly
      if (error.response?.status === 422 && error.response?.data?.detail) {
        // Handle FastAPI validation error format
        if (Array.isArray(error.response.data.detail)) {
          // Extract the first error message
          const firstError = error.response.data.detail[0];
          return {
            success: false,
            message: firstError.msg || 'Validation error occurred',
          };
        } else {
          // If detail is a string
          return {
            success: false,
            message: error.response.data.detail,
          };
        }
      }
      return {
        success: false,
        message: error.response?.data?.detail || error.message || 'Invalid email or password',
      };
    }
  },

  /**
   * Refresh authentication token
   */
  async refreshToken(): Promise<RefreshTokenResponse> {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      // Note: The actual endpoint might require the refresh token in headers or body
      // Adjust based on your backend implementation
      const response = await apiClient.post('/api/v1/auth/refresh', {}, {
        headers: {
          'Authorization': `Bearer ${refreshToken}`
        }
      });

      if (response.status === 200) {
        return {
          success: true,
          access_token: response.data.access_token,
          token_type: response.data.token_type,
          expires_at: response.data.expires_at,
        };
      } else {
        return {
          success: false,
          message: 'Token refresh failed',
        };
      }
    } catch (error: any) {
      console.error('Token refresh error:', error);
      return {
        success: false,
        message: error.response?.data?.detail || error.message || 'Token refresh failed',
      };
    }
  },

  /**
   * Validate the current authentication token
   */
  async validateToken(): Promise<User | null> {
    try {
      // First check if token exists and is valid by decoding it
      const token = localStorage.getItem('access_token');
      if (!token) {
        return null;
      }

      // Try to get user info from the token payload first
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.exp * 1000 > Date.now()) {
          // Token is still valid, now fetch complete user profile
          try {
            const profileResponse = await apiClient.get('/api/v1/auth/profile');

            if (profileResponse.status === 200) {
              return {
                id: profileResponse.data.id,
                email: profileResponse.data.email,
                name: profileResponse.data.name || '', // Include name from profile
                created_at: profileResponse.data.created_at,
                updated_at: profileResponse.data.updated_at,
              };
            }
          } catch (profileError) {
            // If profile fetch fails, fall back to token payload data
            console.error('Profile fetch failed, using token payload:', profileError);
            return {
              id: payload.sub || '',
              email: payload.email || '',
              name: payload.name || '', // Include name if available in token
              created_at: payload.created_at || new Date().toISOString(),
              updated_at: new Date().toISOString(),
            };
          }
        } else {
          return null;
        }
      } catch (decodeError) {
        console.error('Error decoding token:', decodeError);
        return null;
      }
    } catch (error) {
      console.error('Token validation error:', error);
      return null;
    }

    // Default return if somehow no other return statements are reached
    return null;
  },

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      // Call backend logout endpoint if needed
      await apiClient.post('/api/v1/auth/logout').catch((error) => {
        // Ignore logout errors, just log them
        console.error('Backend logout failed:', error);
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Remove tokens from storage regardless of backend response
      apiClient.removeToken();
    }
  },
};