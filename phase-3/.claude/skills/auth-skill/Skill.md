---
name: auth-skill
description: Implement secure authentication flows including signup, signin, password hashing, JWT tokens, and integration with backend services.
---

# Auth Skill – Signup & Signin

## Instructions

1. **User Authentication Flows**
   - Signup new users with email/password
   - Signin existing users
   - Implement password hashing for security
   - Generate JWT tokens for session management
   - Validate tokens for protected routes

2. **Password Security**
   - Use bcrypt or argon2 for hashing
   - Never store plain text passwords
   - Implement password strength checks

3. **Token Management**
   - JWT tokens with expiry time
   - Refresh tokens for long sessions
   - Securely store tokens in cookies or localStorage
   - Validate JWTs on backend API requests

4. **Integration**
   - Connect authentication with backend API
   - Support role-based access if needed
   - Graceful error handling (invalid credentials, expired token)
   - Optional social login integration (Google, GitHub, etc.)

## Best Practices
- Always hash passwords before storing
- Use HTTPS for all API calls
- Short-lived JWTs for security
- Provide clear user feedback for auth errors
- Keep frontend and backend auth logic consistent

## Example Structure
```javascript
// Example: Signup
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// Signup function
async function signup(email, password) {
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = { email, password: hashedPassword };
  // Save user to DB
  return user;
}

// Signin function
async function signin(email, password, dbUser) {
  const valid = await bcrypt.compare(password, dbUser.password);
  if (!valid) throw new Error('Invalid credentials');
  const token = jwt.sign({ id: dbUser.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  return token;
}
