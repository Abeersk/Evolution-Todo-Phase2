// frontend/src/components/chat/ChatContainer.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Message } from '@/src/types/chat';
import { sendMessage, AuthError } from '@/src/lib/api/chat';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';

interface ChatContainerProps {
  userName?: string;
}

const CONVERSATION_ID_KEY = 'chat_conversation_id';
const MESSAGES_KEY = 'chat_messages';

export function ChatContainer({ userName }: ChatContainerProps) {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [lastUserMessage, setLastUserMessage] = useState<string>('');
  const [isHydrated, setIsHydrated] = useState(false);

  // Load conversation ID and messages from localStorage on mount
  useEffect(() => {
    try {
      const savedConversationId = localStorage.getItem(CONVERSATION_ID_KEY);
      const savedMessages = localStorage.getItem(MESSAGES_KEY);

      if (savedConversationId) {
        setConversationId(savedConversationId);
      }

      if (savedMessages) {
        const parsedMessages = JSON.parse(savedMessages);
        setMessages(parsedMessages);
      }
    } catch (err) {
      console.error('Failed to load conversation from localStorage:', err);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Save conversation ID to localStorage when it changes
  useEffect(() => {
    if (!isHydrated) return;

    if (conversationId) {
      localStorage.setItem(CONVERSATION_ID_KEY, conversationId);
    } else {
      localStorage.removeItem(CONVERSATION_ID_KEY);
    }
  }, [conversationId, isHydrated]);

  // Save messages to localStorage when they change
  useEffect(() => {
    if (!isHydrated) return;

    if (messages.length > 0) {
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
    } else {
      localStorage.removeItem(MESSAGES_KEY);
    }
  }, [messages, isHydrated]);

  const handleSendMessage = async (content: string) => {
    // Clear any previous errors
    setError(null);
    setLastUserMessage(content);

    // Optimistic update: add user message immediately
    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      // Send message to backend
      const response = await sendMessage(content, conversationId);

      // Update conversation ID if this is the first message
      if (!conversationId && response.conversation_id) {
        setConversationId(response.conversation_id);
      }

      // Add assistant response
      const assistantMessage: Message = {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: response.message,
        timestamp: response.created_at,
        tool_calls: response.tool_calls.length > 0 ? response.tool_calls : undefined,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      // Log the full error for debugging
      console.error('Chat error:', err);

      // Handle timeout errors specifically
      if (err instanceof Error && (err.message.includes('timeout') || err.message.includes('exceeded'))) {
        setError('The request took too long. The AI service might be slow. Please try again.');
        setMessages((prev) => prev.filter((msg) => msg.id !== userMessage.id));
        return;
      }

      // Handle authentication errors - redirect to login
      if (err instanceof AuthError) {
        // Clear localStorage and redirect to signin
        localStorage.removeItem(CONVERSATION_ID_KEY);
        localStorage.removeItem(MESSAGES_KEY);
        router.push('/auth/signin');
        return;
      }

      // Handle other error types
      let errorMessage = 'Failed to send message. Please try again.';

      if (err instanceof Error) {
        errorMessage = err.message;
        console.error('Error details:', err.stack);
      }

      setError(errorMessage);

      // Remove the optimistic user message on error
      setMessages((prev) => prev.filter((msg) => msg.id !== userMessage.id));
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    if (lastUserMessage) {
      handleSendMessage(lastUserMessage);
    }
  };

  const handleNewConversation = () => {
    setMessages([]);
    setConversationId(null);
    setError(null);
    setLastUserMessage('');
  };

  return (
    <div className="flex flex-col h-full bg-linear-to-b from-gray-50 to-white">
      {/* Enhanced Header */}
      <div className="border-b border-gray-200 bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-md">
                <span className="text-xl">💬</span>
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-900">AI Task Assistant</h1>
                <p className="text-xs text-gray-500">
                  {messages.length > 0 ? `${messages.length} messages` : 'Start a conversation'}
                </p>
              </div>
            </div>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleNewConversation}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-all duration-200"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="hidden sm:inline">New Chat</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Message list */}
      <MessageList
        messages={messages}
        loading={loading}
        error={error}
        userName={userName}
        onRetry={handleRetry}
      />

      {/* Chat input */}
      <ChatInput
        onSend={handleSendMessage}
        disabled={loading}
        loading={loading}
        placeholder="Ask me to add, list, complete, or delete tasks..."
      />
    </div>
  );
}


