// frontend/src/components/chat/ChatInput.tsx
'use client';

import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { Button } from '@/src/components/ui/Button';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  loading?: boolean;
  placeholder?: string;
}

const SUGGESTED_PROMPTS = [
  '📝 Add a task',
  '📋 Show my tasks',
  '✅ Mark task complete',
  '🗑️ Delete a task',
];

export function ChatInput({
  onSend,
  disabled = false,
  loading = false,
  placeholder = 'Type a message...',
}: ChatInputProps) {
  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const newHeight = Math.min(textareaRef.current.scrollHeight, 120);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  }, [input]);

  // Hide suggestions when user starts typing
  useEffect(() => {
    if (input.trim()) {
      setShowSuggestions(false);
    }
  }, [input]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (trimmed && !loading && !disabled) {
      onSend(trimmed);
      setInput('');
      setShowSuggestions(true);
      // Blur textarea to prevent accidental re-submission
      if (textareaRef.current) {
        textareaRef.current.blur();
        // Re-focus after a short delay for better UX
        setTimeout(() => textareaRef.current?.focus(), 100);
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    const text = suggestion.replace(/^[^\s]+\s/, ''); // Remove emoji
    setInput(text);
    setShowSuggestions(false);
    textareaRef.current?.focus();
  };

  const isDisabled = disabled || loading || !input.trim();
  const charCount = input.length;
  const isOverLimit = charCount > 2000;

  return (
    <div className="border-t border-gray-200 bg-linear-to-b from-white to-gray-50">
      <div className="max-w-4xl mx-auto p-3 sm:p-4">
        {/* Suggested prompts */}
        {showSuggestions && !input && (
          <div className="mb-3 animate-fadeIn">
            <p className="text-xs font-medium text-gray-500 mb-2">Quick actions:</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSuggestionClick(prompt)}
                  disabled={disabled || loading}
                  className="px-3 py-1.5 text-sm bg-white border border-gray-200 rounded-full hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input area */}
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled || loading}
            className="w-full resize-none border-2 border-gray-200 rounded-2xl px-4 py-3 pr-12 text-sm sm:text-base focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-gray-100 disabled:cursor-not-allowed transition-all duration-200 shadow-sm"
            rows={1}
            maxLength={2000}
          />

          {/* Send button (inside textarea) */}
          <button
            type="button"
            onClick={handleSend}
            disabled={isDisabled}
            className={`absolute right-2 bottom-2 p-2 rounded-xl transition-all duration-200 ${
              isDisabled
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700 hover:scale-105 active:scale-95 shadow-md'
            }`}
            title="Send message (Enter)"
          >
            {loading ? (
              <svg
                className="animate-spin h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Character count and hints */}
        <div className="flex items-center justify-between mt-2 px-1">
          <span className="text-xs text-gray-400">
            Press <kbd className="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs font-mono">Enter</kbd> to send, <kbd className="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs font-mono">Shift+Enter</kbd> for new line
          </span>
          <span className={`text-xs font-medium ${isOverLimit ? 'text-red-600' : 'text-gray-500'}`}>
            {charCount}/2000
          </span>
        </div>
      </div>
    </div>
  );
}












