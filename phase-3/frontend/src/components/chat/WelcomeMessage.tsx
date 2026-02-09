// frontend/src/components/chat/WelcomeMessage.tsx
'use client';

interface WelcomeMessageProps {
  userName?: string;
}

export function WelcomeMessage({ userName }: WelcomeMessageProps) {
  const examples = [
    { icon: '➕', text: 'Add a task to buy groceries', color: 'from-green-400 to-green-600' },
    { icon: '📋', text: 'Show me all my tasks', color: 'from-blue-400 to-blue-600' },
    { icon: '✅', text: 'Mark task 3 as complete', color: 'from-purple-400 to-purple-600' },
    { icon: '🗑️', text: 'Delete the meeting task', color: 'from-red-400 to-red-600' },
  ];

  return (
    <div className="max-w-2xl mx-auto text-center py-12 px-4 animate-fadeIn">
      {/* Hero Section */}
      <div className="mb-8">
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg animate-bounce" style={{ animationDuration: '2s' }}>
          <span className="text-4xl">🤖</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
          Welcome{userName ? `, ${userName}` : ''}! 👋
        </h2>
        <p className="text-lg text-gray-600 max-w-md mx-auto">
          I'm your AI task management assistant. Talk to me naturally to manage your tasks effortlessly.
        </p>
      </div>

      {/* Features Grid */}
      <div className="mb-8">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 max-w-lg mx-auto">
          <div className="bg-linear-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
            <div className="text-2xl mb-2">💬</div>
            <p className="text-sm font-semibold text-gray-800">Natural Language</p>
            <p className="text-xs text-gray-600 mt-1">Chat like you would with a friend</p>
          </div>
          <div className="bg-linear-to-br from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
            <div className="text-2xl mb-2">⚡</div>
            <p className="text-sm font-semibold text-gray-800">Instant Actions</p>
            <p className="text-xs text-gray-600 mt-1">Tasks managed in real-time</p>
          </div>
          <div className="bg-linear-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
            <div className="text-2xl mb-2">🌍</div>
            <p className="text-sm font-semibold text-gray-800">Multi-Language</p>
            <p className="text-xs text-gray-600 mt-1">English, Roman Urdu & more</p>
          </div>
          <div className="bg-linear-to-br from-orange-50 to-orange-100 rounded-xl p-4 border border-orange-200">
            <div className="text-2xl mb-2">🔒</div>
            <p className="text-sm font-semibold text-gray-800">Secure & Private</p>
            <p className="text-xs text-gray-600 mt-1">Your data is protected</p>
          </div>
        </div>
      </div>

      {/* Example Commands */}
      <div className="space-y-4">
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="h-px flex-1 bg-linear-to-r from-transparent to-gray-300"></div>
          <p className="text-sm font-semibold text-gray-700">Try these commands</p>
          <div className="h-px flex-1 bg-linear-to-l from-transparent to-gray-300"></div>
        </div>

        <div className="space-y-2">
          {examples.map((example, idx) => (
            <div
              key={idx}
              className="group bg-white border border-gray-200 rounded-xl p-3 hover:border-blue-400 hover:shadow-md transition-all duration-200 cursor-pointer animate-slideUp"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg bg-linear-to-br ${example.color} flex items-center justify-center text-xl shadow-sm group-hover:scale-110 transition-transform duration-200`}>
                  {example.icon}
                </div>
                <p className="text-sm sm:text-base text-gray-700 font-medium group-hover:text-blue-600 transition-colors">
                  "{example.text}"
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Call to Action */}
      <div className="mt-8 p-4 bg-linear-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
        <p className="text-sm text-gray-700">
          💡 <span className="font-semibold">Pro tip:</span> You can also use Roman Urdu like "Mera task add ker do"
        </p>
      </div>
    </div>
  );
}

