// frontend/src/types/chat.ts
// TypeScript types for Custom Chat UI

// ============================================================================
// Message Types
// ============================================================================

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  tool_calls?: ToolCall[];
}

export interface ToolCall {
  tool: string;
  arguments: Record<string, any>;
}

// ============================================================================
// State Types
// ============================================================================

export interface ChatState {
  messages: Message[];
  loading: boolean;
  error: string | null;
  conversationId: string | null;
}

// ============================================================================
// API Types
// ============================================================================

export interface ChatRequest {
  message: string;
  conversation_id?: string;
}

export interface ChatResponse {
  conversation_id: string;
  message: string;
  tool_calls: ToolCall[];
  created_at: string;
}

// ============================================================================
// Component Props Types
// ============================================================================

export interface MessageBubbleProps {
  message: Message;
  className?: string;
}

export interface MessageListProps {
  messages: Message[];
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
}

export interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  loading?: boolean;
  placeholder?: string;
}

export interface LoadingIndicatorProps {
  // No props needed
}

export interface WelcomeMessageProps {
  userName?: string;
}

// ============================================================================
// Error Types
// ============================================================================

export type ChatErrorType = 'auth' | 'network' | 'server' | 'validation';

export interface ChatError {
  type: ChatErrorType;
  message: string;
  retryable: boolean;
}
