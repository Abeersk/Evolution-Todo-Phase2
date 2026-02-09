// frontend/src/components/chat/MessageList.tsx
'use client';

import { useEffect, useRef } from 'react';
import { Message } from '@/src/types/chat';
import { MessageBubble } from './MessageBubble';
import { LoadingIndicator } from './LoadingIndicator';
import { WelcomeMessage } from './WelcomeMessage';

interface MessageListProps {
  messages: Message[];
  loading?: boolean;
  error?: string | null;
  userName?: string;
  onRetry?: () => void;
}

export function MessageList({
  messages,
  loading = false,
  error = null,
  userName,
  onRetry,
}: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const userScrolledRef = useRef(false);

  // Track if user has manually scrolled up
  const handleScroll = () => {
    if (containerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
      userScrolledRef.current = !isAtBottom;
    }
  };

  // Auto-scroll to bottom on new messages (unless user scrolled up)
  useEffect(() => {
    if (!userScrolledRef.current && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  // Show welcome message when no messages
  if (messages.length === 0 && !loading) {
    return (
      <div className="flex-1 overflow-y-auto p-4 bg-linear-to-b from-gray-50 to-white">
        <WelcomeMessage userName={userName} />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto p-4 bg-linear-to-b from-gray-50 to-white"
    >
      <div className="max-w-4xl mx-auto">
        {/* Error banner with improved styling */}
        {error && (
          <div className="mb-4 p-4 bg-linear-to-r from-red-50 to-red-100 border-l-4 border-red-500 rounded-lg shadow-sm animate-slideDown">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 flex-1">
                <div className="shrink-0 w-6 h-6 rounded-full bg-red-500 flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-red-900">Something went wrong</p>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="ml-4 px-3 py-1.5 text-sm font-medium text-red-700 bg-white hover:bg-red-50 border border-red-300 rounded-lg transition-all duration-200 hover:shadow-md"
                >
                  Retry
                </button>
              )}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}

        {/* Loading indicator */}
        {loading && <LoadingIndicator />}

        {/* Scroll anchor */}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
