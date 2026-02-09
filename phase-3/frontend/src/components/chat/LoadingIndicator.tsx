// frontend/src/components/chat/LoadingIndicator.tsx
'use client';

export function LoadingIndicator() {
  return (
    <div className="flex justify-start mb-4 animate-fadeIn">
      <div className="flex items-end gap-2">
        {/* Avatar */}
        <div className="shrink-0 w-8 h-8 rounded-full bg-linear-to-br from-gray-300 to-gray-400 flex items-center justify-center text-sm">
          🤖
        </div>

        {/* Loading bubble */}
        <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-5 py-4 shadow-sm">
          <div className="flex space-x-2">
            <div
              className="w-2.5 h-2.5 bg-linear-to-br from-blue-400 to-blue-600 rounded-full animate-bounce"
              style={{ animationDelay: '0ms', animationDuration: '1s' }}
            />
            <div
              className="w-2.5 h-2.5 bg-linear-to-br from-blue-400 to-blue-600 rounded-full animate-bounce"
              style={{ animationDelay: '200ms', animationDuration: '1s' }}
            />
            <div
              className="w-2.5 h-2.5 bg-linear-to-br from-blue-400 to-blue-600 rounded-full animate-bounce"
              style={{ animationDelay: '400ms', animationDuration: '1s' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
