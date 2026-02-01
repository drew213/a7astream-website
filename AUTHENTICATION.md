# Authentication System Documentation

## Overview

The A7Astream website uses an independent, secure JWT-based authentication system with email/password credentials. This system is completely independent of any external OAuth providers and includes comprehensive security features.

## Features

### Core Authentication
- **Email/Password Registration**: Users register with email, password, and name
- **Secure Password Hashing**: Bcrypt with 12 rounds for password storage
- **JWT Tokens**: Stateless authentication using JSON Web Tokens
- **HTTP-Only Cookies**: Tokens stored in secure, HTTP-only cookies to prevent XSS attacks

### Security Features
- **Password Strength Validation**: Enforces minimum 8 characters with uppercase, lowercase, and numbers
- **Email Verification**: Users must verify their email before full account access
- **Password Reset Flow**: Secure token-based password reset with expiration
- **Security Headers**: Helmet.js for comprehensive HTTP security headers
- **CORS Protection**: Configured CORS policy for API endpoints
- **Rate Limiting**: (To be implemented) Protection against brute-force attacks

### User Experience
- **Login**: Simple email/password login with JWT cookie
- **Registration**: Account creation with automatic verification email
- **Forgot Password**: Request password reset link via email
- **Email Verification**: Click verification link in email to activate account
- **Logout**: Clear authentication cookie and session

## Architecture

### Backend Components

#### 1. Authentication Service (`server/auth.ts`)
Core authentication logic including:
- `hashPassword(password)`: Hash passwords with bcrypt
- `verifyPassword(password, hash)`: Verify password against hash
- `generateToken(userId, email, role)`: Create JWT token
- `verifyToken(token)`: Validate and decode JWT token
- `validatePasswordStrength(password)`: Check password requirements
- `validateEmail(email)`: Validate email format

#### 2. Authentication Middleware (`server/_core/authMiddleware.ts`)
- `authenticateRequest(req)`: Extract and verify JWT from cookies
- Returns user object or null for unauthenticated requests

#### 3. Authentication Router (`server/authRouter.ts`)
tRPC procedures for authentication:
- `auth.register`: Create new user account
- `auth.login`: Authenticate and issue JWT
- `auth.logout`: Clear authentication cookie
- `auth.me`: Get current user info
- `auth.verifyEmail`: Verify email with token
- `auth.requestPasswordReset`: Send password reset email
- `auth.resetPassword`: Reset password with token

#### 4. Database Schema (`drizzle/schema.ts`)
**Users Table:**
- `id`: Auto-increment primary key
- `email`: Unique email address
- `passwordHash`: Bcrypt hashed password
- `name`: User's full name
- `emailVerified`: Boolean flag for email verification
- `verificationToken`: Token for email verification (nullable)
- `role`: Enum (`user` | `admin`)
- `createdAt`, `updatedAt`, `lastSignedIn`: Timestamps

**Password Reset Tokens Table:**
- `id`: Auto-increment primary key
- `userId`: Foreign key to users table
- `token`: Unique reset token
- `expiresAt`: Token expiration timestamp
- `used`: Boolean flag if token was used
- `createdAt`: Timestamp

### Frontend Components

#### 1. Authentication Pages
- `/login` - Login form (`client/src/pages/Login.tsx`)
- `/signup` - Registration form (`client/src/pages/RegisterAccount.tsx`)
- `/forgot-password` - Password reset request (`client/src/pages/ForgotPassword.tsx`)
- `/reset-password?token=xxx` - Password reset form (`client/src/pages/ResetPassword.tsx`)
- `/verify-email?token=xxx` - Email verification (`client/src/pages/VerifyEmail.tsx`)

#### 2. Authentication Hook
`useAuth()` hook (`client/src/_core/hooks/useAuth.ts`):
```typescript
const { user, loading, error, isAuthenticated, logout, refresh } = useAuth({
  redirectOnUnauthenticated: true, // Optional: redirect to /login if not authenticated
  redirectPath: "/login" // Optional: custom redirect path
});
```

## Security Best Practices

### Password Requirements
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- Recommended: Special characters for extra security

### JWT Token Security
- Tokens expire after 7 days
- Stored in HTTP-only cookies (not accessible via JavaScript)
- Secure flag enabled in production (HTTPS only)
- SameSite=None for cross-origin support

### Email Verification
- Verification tokens are single-use
- Tokens expire after 24 hours
- Users cannot access full features until verified

### Password Reset
- Reset tokens expire after 1 hour
- Tokens are single-use
- Email sent to registered address only
- No user enumeration (same response for existing/non-existing emails)

## Environment Variables

Required environment variables for authentication:

```env
# JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET=your-super-secret-jwt-key-here

# SMTP Configuration for emails
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@a7astream.com
SMTP_FROM_NAME=A7Astream
```

## API Endpoints

### Authentication Endpoints (tRPC)

#### Register
```typescript
trpc.auth.register.useMutation({
  name: string,
  email: string,
  password: string
})
// Returns: { success: true, message: string }
```

#### Login
```typescript
trpc.auth.login.useMutation({
  email: string,
  password: string
})
// Returns: { success: true, user: User }
// Sets auth_token cookie
```

#### Logout
```typescript
trpc.auth.logout.useMutation()
// Returns: { success: true }
// Clears auth_token cookie
```

#### Get Current User
```typescript
trpc.auth.me.useQuery()
// Returns: User | null
```

#### Verify Email
```typescript
trpc.auth.verifyEmail.useMutation({
  token: string
})
// Returns: { success: true, message: string }
```

#### Request Password Reset
```typescript
trpc.auth.requestPasswordReset.useMutation({
  email: string
})
// Returns: { success: true, message: string }
```

#### Reset Password
```typescript
trpc.auth.resetPassword.useMutation({
  token: string,
  newPassword: string
})
// Returns: { success: true, message: string }
```

## Testing

Comprehensive test suite in `server/auth.test.ts`:
- Password hashing and verification
- JWT token generation and validation
- Password strength validation
- Email format validation

Run tests:
```bash
pnpm test
```

## Migration from Manus OAuth

The authentication system has been migrated from Manus OAuth to independent JWT authentication:

1. **Old OAuth routes disabled**: `/api/oauth/callback` returns 410 Gone
2. **Database schema updated**: Added `passwordHash`, `emailVerified`, `verificationToken` fields
3. **New authentication flow**: Email/password instead of OAuth redirect
4. **Backward compatibility**: Old OAuth SDK methods stubbed out but not removed

## Future Enhancements

### Planned Features
1. **Rate Limiting**: Implement express-rate-limit on auth endpoints
2. **Two-Factor Authentication (2FA)**: TOTP-based 2FA support
3. **Social Login**: Optional OAuth providers (Google, GitHub) as alternatives
4. **Session Management**: View and revoke active sessions
5. **Account Deletion**: Self-service account deletion with confirmation
6. **Password History**: Prevent reuse of recent passwords
7. **Login Notifications**: Email alerts for new login locations

### Security Roadmap
1. **CSRF Protection**: Implement CSRF tokens for state-changing operations
2. **Brute Force Protection**: Rate limiting + account lockout after failed attempts
3. **IP Whitelisting**: Optional IP-based access control for admin accounts
4. **Audit Logging**: Comprehensive logging of authentication events
5. **Security Headers**: Enhanced CSP and additional security headers

## Troubleshooting

### Common Issues

**Issue: "Invalid credentials" on login**
- Verify email and password are correct
- Check if email is verified (check `emailVerified` field in database)
- Ensure password meets strength requirements

**Issue: Email verification not working**
- Check SMTP configuration in environment variables
- Verify email service credentials are correct
- Check spam folder for verification email
- Ensure verification token hasn't expired (24 hours)

**Issue: Password reset token expired**
- Reset tokens expire after 1 hour
- Request a new password reset link
- Check system time is synchronized

**Issue: JWT token invalid**
- Ensure `JWT_SECRET` environment variable is set
- Check token hasn't expired (7 days)
- Clear cookies and log in again

## Support

For authentication-related issues:
1. Check this documentation first
2. Review test files for usage examples
3. Check server logs for detailed error messages
4. Contact development team for assistance

## License

This authentication system is part of the A7Astream project and follows the same license terms.
