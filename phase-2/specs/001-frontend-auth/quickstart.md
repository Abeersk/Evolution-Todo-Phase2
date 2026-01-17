# Quickstart Guide: Todo Frontend Authentication

## Overview
This guide provides instructions for setting up, developing, and running the Todo Frontend Authentication built with Next.js 16+ and Better Auth integration.

## Prerequisites

- Node.js 18.x or higher
- npm or yarn package manager
- Access to the backend API (FastAPI server)
- Git for version control

## Environment Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd <repository-directory>
   ```

2. **Navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

3. **Install dependencies**:
   ```bash
   npm install
   # or
   yarn install
   ```

4. **Create environment variables file**:
   ```bash
   cp .env.example .env.local
   ```

5. **Configure environment variables**:
   Edit `.env.local` and set the following:
   ```
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
   NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:8000
   ```

## Development

1. **Start the development server**:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

2. **Access the application**:
   Open [http://localhost:3000](http://localhost:3000) in your browser

3. **Development features**:
   - Hot reloading for code changes
   - Real-time error reporting
   - TypeScript compilation
   - Tailwind CSS hot reloading

## Project Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/             # Authentication routes (signup, login)
│   │   │   ├── signup/
│   │   │   └── login/
│   │   ├── dashboard/          # Protected task management routes
│   │   │   ├── tasks/
│   │   │   └── profile/
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Home page
│   │   └── globals.css         # Global styles
│   ├── components/             # Reusable UI components
│   │   ├── auth/               # Authentication-related components
│   │   ├── tasks/              # Task management components
│   │   ├── ui/                 # Base UI components (buttons, forms, etc.)
│   │   └── providers/          # Context providers
│   ├── hooks/                  # Custom React hooks
│   │   ├── useAuth.ts          # Authentication state management
│   │   └── useTasks.ts         # Task management hooks
│   ├── services/               # API service layer
│   │   ├── api-client.ts       # Centralized API client with JWT handling
│   │   ├── auth-service.ts     # Authentication API calls
│   │   └── task-service.ts     # Task management API calls
│   ├── types/                  # TypeScript type definitions
│   │   ├── user.ts             # User-related types
│   │   └── task.ts             # Task-related types
│   └── utils/                  # Utility functions
│       ├── validators.ts       # Form validation schemas
│       └── helpers.ts          # Helper functions
├── public/                     # Static assets
├── package.json
├── tsconfig.json
├── next.config.js
└── tailwind.config.js
```

## Key Features

### Authentication
- User registration and login
- Protected routes using Better Auth
- JWT token management
- Session handling

### Task Management
- Create, read, update, and delete tasks
- Toggle task completion status
- User-specific task isolation
- Responsive UI for all device sizes

### API Integration
- Centralized API client with JWT token handling
- Automatic error handling
- Loading and error states
- Retry mechanisms for failed requests

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Run tests
npm test

# Run linting
npm run lint

# Run prettier formatting
npm run format

# Run type checking
npm run type-check
```

## API Integration

The frontend communicates with the backend API through the following endpoints:

### Authentication Endpoints
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/logout` - User logout
- `POST /api/v1/auth/refresh` - Token refresh

### Task Management Endpoints
- `GET /api/v1/tasks` - Get user's tasks
- `POST /api/v1/tasks` - Create a new task
- `PUT /api/v1/tasks/{id}` - Update a task
- `DELETE /api/v1/tasks/{id}` - Delete a task
- `PATCH /api/v1/tasks/{id}/toggle-complete` - Toggle task completion

All authenticated requests require a `Authorization: Bearer {token}` header.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | Backend API base URL | `http://localhost:8000` |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Better Auth URL | `http://localhost:8000` |
| `NEXTPUBLICAPPNAME` | Application name | `Todo App` |

## Testing

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run end-to-end tests
npm run test:e2e
```

### Test Structure
- Unit tests for individual components
- Integration tests for API services
- End-to-end tests for critical user flows

## Deployment

### Build Process
```bash
# Create production build
npm run build
```

### Environment Configuration
For production deployment, configure these environment variables:
```
NEXT_PUBLIC_API_BASE_URL=https://your-backend-domain.com
NEXT_PUBLIC_BETTER_AUTH_URL=https://your-backend-domain.com
```

## Troubleshooting

### Common Issues

1. **API requests returning 401 Unauthorized**:
   - Check that JWT tokens are properly stored and sent
   - Verify backend authentication is working correctly

2. **Pages not rendering after login**:
   - Check authentication state management
   - Verify protected route implementation

3. **Styling not applied**:
   - Ensure Tailwind CSS is properly configured
   - Check for CSS conflicts

### Debugging Tips
- Use browser developer tools to inspect network requests
- Check console for JavaScript errors
- Verify environment variables are set correctly
- Monitor authentication state in React DevTools