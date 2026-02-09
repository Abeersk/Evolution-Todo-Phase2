// frontend/src/components/chat/MessageBubble.tsx
'use client';

import { useState } from 'react';
import { Message } from '@/src/types/chat';
import { formatDistanceToNow } from 'date-fns';

interface MessageBubbleProps {
  message: Message;
  className?: string;
}

export function MessageBubble({ message, className = '' }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  // Format timestamp
  const formatTimestamp = (timestamp: string) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch {
      return '';
    }
  };

  // Copy message content
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Tool icon mapping
  const getToolIcon = (toolName: string) => {
    const icons: Record<string, string> = {
      add_task: '➕',
      list_tasks: '📋',
      complete_task: '✅',
      delete_task: '🗑️',
      update_task: '✏️',
    };
    return icons[toolName] || '🔧';
  };

  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4 animate-fadeIn`}
      style={{ animationDuration: '0.3s' }}
    >
      <div className={`flex ${isUser ? 'flex-row-reverse' : 'flex-row'} items-end gap-2 max-w-[95%] sm:max-w-[85%] md:max-w-[75%]`}>
        {/* Avatar */}
        <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
          isUser
            ? 'bg-linear-to-br from-blue-500 to-blue-600 text-white'
            : 'bg-linear-to-br from-gray-300 to-gray-400 text-gray-700'
        }`}>
          {isUser ? '👤' : '🤖'}
        </div>

        {/* Message bubble */}
        <div className="flex flex-col gap-1 min-w-0">
          <div
            className={`group relative rounded-2xl px-4 py-3 shadow-sm transition-all duration-200 hover:shadow-md ${
              isUser
                ? 'bg-linear-to-br from-blue-600 to-blue-700 text-white rounded-br-sm'
                : 'bg-white border border-gray-200 text-gray-900 rounded-bl-sm'
            } ${className}`}
          >
            {/* Copy button */}
            <button
              type="button"
              onClick={handleCopy}
              className={`absolute top-2 ${isUser ? 'left-2' : 'right-2'} opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1.5 rounded-lg ${
                isUser ? 'bg-blue-500 hover:bg-blue-400' : 'bg-gray-100 hover:bg-gray-200'
              }`}
              title="Copy message"
            >
              {copied ? (
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              )}
            </button>

            {/* Message content */}
            <p className="text-sm sm:text-base whitespace-pre-wrap wrap-break-word leading-relaxed">
              {message.content}
            </p>

            {/* Tool calls badge */}
            {message.tool_calls && message.tool_calls.length > 0 && (
              <div className={`mt-3 pt-3 border-t ${isUser ? 'border-blue-500' : 'border-gray-200'}`}>
                <div className="flex flex-wrap gap-1.5">
                  {message.tool_calls.map((tc, idx) => (
                    <span
                      key={idx}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        isUser
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      <span>{getToolIcon(tc.tool)}</span>
                      <span>{tc.tool.replace('_', ' ')}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Timestamp */}
          <span className={`text-xs px-2 ${isUser ? 'text-right' : 'text-left'} text-gray-500`}>
            {formatTimestamp(message.timestamp)}
          </span>
        </div>
      </div>
    </div>
  );
}
