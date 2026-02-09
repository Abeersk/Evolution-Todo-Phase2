// frontend/src/lib/api/chat.ts
// Chat API client for conversational task management

import { apiClient } from '@/src/services/api-client';
import { ChatRequest, ChatResponse } from '@/src/types/chat';

// Custom error classes for typed error handling
export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class ServerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ServerError';
  }
}

export class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkError';
  }
}

/**
 * Send a message to the chat endpoint and receive AI response
 *
 * @param message - User's message text (max 2000 characters)
 * @param conversationId - Optional UUID of existing conversation
 * @returns Promise resolving to ChatResponse with conversation_id, message, tool_calls
 * @throws AuthError, ValidationError, ServerError, NetworkError
 */
export async function sendMessage(
  message: string,
  conversationId: string | null
): Promise<ChatResponse> {
  try {
    // Validate message
    if (!message || !message.trim()) {
      throw new ValidationError('Message cannot be empty');
    }

    if (message.length > 2000) {
      throw new ValidationError('Message exceeds maximum length of 2000 characters');
    }

    // Build request payload
    const payload: ChatRequest = {
      message: message.trim(),
    };

    if (conversationId) {
      payload.conversation_id = conversationId;
    }

    // Send request to chat endpoint
    // Note: apiClient automatically adds Authorization header with JWT token
    const response = await apiClient.post<ChatResponse>('/api/v1/chat', payload, {
      timeout: 30000, // 30 seconds for AI processing
    });

    return response.data;

  } catch (error: any) {
    // Handle different error types

    // 401 - Authentication error
    if (error.response?.status === 401) {
      throw new AuthError('Your session has expired. Please log in again.');
    }

    // 400 - Validation error
    if (error.response?.status === 400) {
      const detail = error.response.data?.detail || 'Invalid request';
      throw new ValidationError(detail);
    }

    // 500 - Server error
    if (error.response?.status === 500) {
      throw new ServerError('Something went wrong. Please try again.');
    }

    // Network error (no response)
    if (!error.response) {
      throw new NetworkError('Unable to connect. Please check your internet connection.');
    }

    // Unknown error
    throw new Error('An unexpected error occurred');
  }
}

/**
 * Chat service object with API methods
 */
export const chatService = {
  sendMessage,
};
