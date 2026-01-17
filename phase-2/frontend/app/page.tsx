import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
          <div className="bg-white rounded-full p-4 shadow-lg mb-8">
            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center mx-auto" />
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Welcome to Todo Manager
          </h1>

          <p className="text-lg text-gray-600 mb-10 max-w-xl">
            A secure and intuitive task management application designed to help you stay organized and productive.
            Sign in to manage your tasks efficiently.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/login"
              className="px-8 py-3 bg-blue-600 text-white font-medium rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-300 text-center"
            >
              Sign In
            </Link>

            <Link
              href="/signup"
              className="px-8 py-3 bg-white text-blue-600 font-medium rounded-lg shadow-md border border-blue-200 hover:bg-blue-50 transition-colors duration-300 text-center"
            >
              Create Account
            </Link>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Organize Tasks</h3>
            <p className="text-gray-600">Easily create, update, and organize your daily tasks</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Stay Focused</h3>
            <p className="text-gray-600">Track your progress and stay focused on your goals</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Secure Access</h3>
            <p className="text-gray-600">Your data is protected with secure authentication</p>
          </div>
        </div>
      </div>
    </div>
  );
}
