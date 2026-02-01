# Local Development Guide

This guide will help you set up the A7Astream website for local development on your machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 22.x or higher ([Download](https://nodejs.org/))
- **pnpm** 10.x or higher ([Install](https://pnpm.io/installation))
- **MySQL** 8.x or compatible database
- **Git** for version control

## Step-by-Step Setup

### 1. Install Node.js and pnpm

```bash
# Check if Node.js is installed
node --version  # Should be 22.x or higher

# Install pnpm globally
npm install -g pnpm

# Verify pnpm installation
pnpm --version
```

### 2. Clone the Repository

```bash
# Clone from your repository
git clone <repository-url>
cd a7astream-website

# Install all dependencies
pnpm install
```

This will install all required packages including React, Express, tRPC, Drizzle ORM, and more.

### 3. Set Up MySQL Database

#### Option A: Local MySQL Installation

**macOS (using Homebrew)**:
```bash
brew install mysql
brew services start mysql
mysql -u root -p
```

**Ubuntu/Debian**:
```bash
sudo apt update
sudo apt install mysql-server
sudo systemctl start mysql
sudo mysql -u root -p
```

**Windows**:
Download and install from [MySQL Downloads](https://dev.mysql.com/downloads/installer/)

#### Option B: Docker MySQL

```bash
# Run MySQL in Docker
docker run --name a7astream-mysql \
  -e MYSQL_ROOT_PASSWORD=yourpassword \
  -e MYSQL_DATABASE=a7astream \
  -p 3306:3306 \
  -d mysql:8

# Connect to verify
docker exec -it a7astream-mysql mysql -u root -p
```

#### Option C: Cloud Database (Recommended for Quick Start)

Use a free tier cloud database:

- **PlanetScale**: https://planetscale.com (Free tier available)
- **TiDB Cloud**: https://tidbcloud.com (Free tier available)
- **Railway**: https://railway.app (Free tier available)

#### Create Database

```sql
CREATE DATABASE a7astream CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'a7astream_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON a7astream.* TO 'a7astream_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 4. Configure Environment Variables

The project requires several environment variables. Since this is a Manus-hosted project, many are pre-configured, but you'll need to add SMTP credentials for email functionality.

#### Required Environment Variables

Contact your team lead or project administrator to get:

- `DATABASE_URL` - Your MySQL connection string
- `JWT_SECRET` - Secret key for session cookies
- `VITE_APP_ID` - Manus OAuth application ID
- `OWNER_OPEN_ID` - Your Manus Open ID (for admin access)
- SMTP credentials (see step 5)

#### Example Configuration

```env
# Database
DATABASE_URL=mysql://a7astream_user:your_password@localhost:3306/a7astream

# Authentication (provided by Manus)
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters-long
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://manus.im/oauth
VITE_APP_ID=your-manus-app-id
OWNER_OPEN_ID=your-open-id
OWNER_NAME=Your Name

# Email (see step 5)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@a7astream.com
EMAIL_FROM_NAME=A7Astream Team
```

### 5. Set Up Email (SMTP)

The website sends automated emails to studios after registration. You need SMTP credentials.

#### Option A: Gmail (Easiest for Development)

1. **Enable 2-Factor Authentication** on your Google account
2. **Create App Password**:
   - Go to https://myaccount.google.com/security
   - Click "2-Step Verification"
   - Scroll to "App passwords"
   - Generate password for "Mail"
3. **Configure**:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-16-char-app-password
   EMAIL_FROM=your-email@gmail.com
   ```

#### Option B: SendGrid (Recommended for Production)

1. Sign up at https://sendgrid.com (Free tier: 100 emails/day)
2. Create API key in Settings → API Keys
3. Configure:
   ```env
   SMTP_HOST=smtp.sendgrid.net
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=apikey
   SMTP_PASS=your-sendgrid-api-key
   EMAIL_FROM=noreply@a7astream.com
   ```

#### Option C: Resend (Modern Alternative)

1. Sign up at https://resend.com (Free tier: 100 emails/day)
2. Get API key from dashboard
3. Configure:
   ```env
   SMTP_HOST=smtp.resend.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=resend
   SMTP_PASS=your-resend-api-key
   EMAIL_FROM=noreply@a7astream.com
   ```

See `EMAIL_SETUP.md` for more detailed instructions.

### 6. Initialize Database Schema

```bash
# Generate migration files and apply to database
pnpm db:push

# This command does two things:
# 1. drizzle-kit generate - Creates migration SQL files
# 2. drizzle-kit migrate - Applies migrations to your database
```

You should see output like:
```
✓ Applying migrations...
✓ Migrations applied successfully
```

Verify tables were created:
```bash
mysql -u a7astream_user -p a7astream -e "SHOW TABLES;"
```

You should see: `users`, `studios`, `ndas`

### 7. Start Development Server

```bash
# Start the development server
pnpm dev
```

You should see:
```
Server running on http://localhost:3000/
```

The development server includes:
- **Frontend**: React with Vite (hot module replacement)
- **Backend**: Express with tRPC (auto-restart on changes)
- **TypeScript**: Type checking in watch mode

### 8. Verify Setup

Open your browser and navigate to:

- **Homepage**: http://localhost:3000
- **Registration**: http://localhost:3000/register
- **Admin Dashboard**: http://localhost:3000/admin (requires login)

### 9. Run Tests

```bash
# Run all tests once
pnpm test

# Run tests in watch mode (re-runs on file changes)
pnpm test --watch
```

All tests should pass. If any fail, check your database connection and environment variables.

## Development Workflow

### Making Changes

1. **Frontend Changes** (`client/src/`)
   - Edit React components
   - Changes hot-reload automatically
   - Check browser console for errors

2. **Backend Changes** (`server/`)
   - Edit tRPC procedures or database helpers
   - Server auto-restarts on save
   - Check terminal for errors

3. **Database Changes** (`drizzle/schema.ts`)
   - Modify table schemas
   - Run `pnpm db:push` to apply changes
   - Update query helpers in `server/db.ts`

### Testing Your Changes

1. **Manual Testing**:
   - Test in browser at http://localhost:3000
   - Check mobile responsiveness (Chrome DevTools)
   - Verify email sending (check inbox)

2. **Automated Testing**:
   ```bash
   pnpm test
   ```

3. **Type Checking**:
   ```bash
   pnpm check
   ```

4. **Code Formatting**:
   ```bash
   pnpm format
   ```

### Debugging

#### Frontend Debugging

1. **Browser DevTools**:
   - Press F12 in Chrome/Firefox
   - Check Console tab for errors
   - Use React DevTools extension

2. **Network Tab**:
   - Monitor tRPC requests
   - Check request/response payloads
   - Verify authentication cookies

#### Backend Debugging

1. **Console Logs**:
   ```typescript
   console.log('Debug:', data);
   ```

2. **Database Queries**:
   ```typescript
   const result = await db.select().from(studios);
   console.log('Studios:', result);
   ```

3. **Error Handling**:
   ```typescript
   try {
     // Your code
   } catch (error) {
     console.error('Error:', error);
     throw error;
   }
   ```

## Common Issues and Solutions

### Issue: Port 3000 Already in Use

```bash
# Find and kill process using port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port (edit server/_core/index.ts)
```

### Issue: Database Connection Failed

```bash
# Check MySQL is running
mysql -u root -p

# Verify DATABASE_URL format
# mysql://username:password@host:port/database

# Test connection
mysql -u a7astream_user -p -h localhost a7astream
```

### Issue: pnpm install Fails

```bash
# Clear pnpm cache
pnpm store prune

# Remove node_modules and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Issue: TypeScript Errors

```bash
# Check for type errors
pnpm check

# Common fixes:
# 1. Restart your editor/IDE
# 2. Delete node_modules and reinstall
# 3. Check for missing imports
```

### Issue: Emails Not Sending

1. **Check SMTP credentials** in environment variables
2. **Verify SMTP server** is accessible
3. **Check logs** in terminal for error messages
4. **Test with simple email** first
5. **Review EMAIL_SETUP.md** for provider-specific setup

### Issue: Authentication Not Working

1. **Verify Manus OAuth credentials**:
   - `VITE_APP_ID` is correct
   - `OAUTH_SERVER_URL` is accessible
   - `JWT_SECRET` is set

2. **Check cookies** in browser DevTools:
   - Application → Cookies → localhost:3000
   - Should see session cookie after login

3. **Clear cookies and try again**

## Project Structure Overview

```
a7astream-website/
├── client/                 # Frontend (React + Vite)
│   ├── public/            # Static files (logo, favicons)
│   │   ├── logo.png       # A7A logo
│   │   └── favicon.ico    # Browser icon
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   │   └── ui/        # shadcn/ui components
│   │   ├── pages/         # Page components
│   │   │   ├── Home.tsx   # Landing page
│   │   │   ├── Register.tsx  # Studio registration
│   │   │   ├── NDA.tsx    # Investor NDA
│   │   │   └── Admin.tsx  # Admin dashboard
│   │   ├── lib/           # Utilities
│   │   │   └── trpc.ts    # tRPC client setup
│   │   ├── App.tsx        # Routes
│   │   ├── main.tsx       # Entry point
│   │   └── index.css      # Global styles
│   └── index.html         # HTML template
│
├── server/                # Backend (Express + tRPC)
│   ├── _core/            # Framework code
│   │   ├── index.ts      # Server entry point
│   │   ├── context.ts    # tRPC context
│   │   ├── trpc.ts       # tRPC setup
│   │   └── ...           # OAuth, cookies, etc.
│   ├── db.ts             # Database helpers
│   ├── routers.ts        # tRPC procedures (API)
│   ├── email.ts          # Email service
│   └── *.test.ts         # Test files
│
├── drizzle/              # Database
│   └── schema.ts         # Table definitions
│
├── shared/               # Shared code
│   └── const.ts          # Constants
│
├── package.json          # Dependencies
├── README.md            # Main documentation
├── CONTRIBUTING.md      # Contribution guide
├── EMAIL_SETUP.md       # Email configuration
└── LOCAL_DEVELOPMENT.md # This file
```

## Next Steps

Now that your local environment is set up:

1. **Explore the Code**:
   - Read `README.md` for project overview
   - Check `CONTRIBUTING.md` for development guidelines
   - Review existing components and procedures

2. **Make Your First Change**:
   - Start with a small UI tweak
   - Test locally
   - Run tests and type checking
   - Commit your changes

3. **Learn the Stack**:
   - [tRPC Documentation](https://trpc.io)
   - [Drizzle ORM](https://orm.drizzle.team)
   - [shadcn/ui](https://ui.shadcn.com)
   - [Tailwind CSS](https://tailwindcss.com)

4. **Join the Team**:
   - Ask questions in team chat
   - Review pull requests
   - Share your knowledge

## Getting Help

If you encounter issues not covered in this guide:

1. Check `README.md` and `CONTRIBUTING.md`
2. Search existing issues in the repository
3. Ask in team chat or Slack
4. Create a new issue with:
   - Clear description of the problem
   - Steps to reproduce
   - Error messages
   - Your environment (OS, Node version, etc.)

## Additional Resources

- **Project Documentation**: See `README.md`
- **Email Setup**: See `EMAIL_SETUP.md`
- **Contributing**: See `CONTRIBUTING.md`
- **Database Schema**: See `drizzle/schema.ts`
- **API Endpoints**: See `server/routers.ts`

Happy coding! 🚀
