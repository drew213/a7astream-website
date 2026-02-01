# A7Astream - Pre-Launch Informatics Website

A professional pre-launch website for A7Astream streaming platform, featuring studio beta registration with mandatory NDA signing, investor information, and automated email follow-ups.

## Features

- **Landing Page**: Hero section with platform vision, about section, beta perks, and investor pitch
- **Studio Registration**: Two-step registration process with company information and mandatory NDA e-signature
- **Automated Emails**: Welcome emails sent immediately after registration with platform details
- **Admin Dashboard**: View and manage registered studios and signed NDAs with export functionality
- **Mobile-First Design**: Responsive hamburger menu, optimized typography, and touch-friendly interactions
- **Brand Identity**: A7A logo integration with red (#C8102E) and white color scheme

## Tech Stack

- **Frontend**: React 19 + Vite + Tailwind CSS 4 + Framer Motion
- **Backend**: Express 4 + tRPC 11
- **Database**: MySQL/TiDB via Drizzle ORM
- **Authentication**: Manus OAuth
- **Email**: Nodemailer
- **Signature**: Canvas-based e-signature capture

## Prerequisites

- Node.js 22.x or higher
- pnpm 10.x or higher
- MySQL 8.x or compatible database (TiDB, PlanetScale, etc.)
- SMTP server credentials (Gmail, SendGrid, Resend, or custom)

## Local Development Setup

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd a7astream-website

# Install dependencies
pnpm install
```

### 2. Environment Configuration

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and configure the following variables:

```env
# Database
DATABASE_URL=mysql://user:password@localhost:3306/a7astream

# Authentication (Manus OAuth)
JWT_SECRET=your-jwt-secret-key-min-32-chars
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://manus.im/oauth
VITE_APP_ID=your-manus-app-id
OWNER_OPEN_ID=your-owner-open-id
OWNER_NAME=Your Name

# Email Configuration (see EMAIL_SETUP.md for details)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@a7astream.com

# Optional: Analytics
VITE_ANALYTICS_ENDPOINT=
VITE_ANALYTICS_WEBSITE_ID=

# Optional: Manus Built-in APIs
BUILT_IN_FORGE_API_URL=
BUILT_IN_FORGE_API_KEY=
VITE_FRONTEND_FORGE_API_URL=
VITE_FRONTEND_FORGE_API_KEY=
```

### 3. Database Setup

```bash
# Push schema to database (creates tables)
pnpm db:push

# The command above runs:
# - drizzle-kit generate (generates migration files)
# - drizzle-kit migrate (applies migrations)
```

### 4. Start Development Server

```bash
# Start the dev server (frontend + backend)
pnpm dev

# Server will be available at http://localhost:3000
```

### 5. Run Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test --watch
```

## Project Structure

```
a7astream-website/
├── client/                    # Frontend React application
│   ├── public/               # Static assets (logo, favicons)
│   ├── src/
│   │   ├── components/       # Reusable UI components (shadcn/ui)
│   │   ├── pages/           # Page components
│   │   │   ├── Home.tsx     # Landing page
│   │   │   ├── Register.tsx # Studio registration with NDA
│   │   │   ├── NDA.tsx      # Standalone NDA page (investors)
│   │   │   └── Admin.tsx    # Admin dashboard
│   │   ├── lib/             # Utilities and tRPC client
│   │   ├── App.tsx          # Routes and layout
│   │   └── index.css        # Global styles and theme
├── server/                   # Backend Express + tRPC
│   ├── _core/               # Framework code (OAuth, context, etc.)
│   ├── db.ts                # Database query helpers
│   ├── routers.ts           # tRPC procedures (API endpoints)
│   ├── email.ts             # Email service
│   └── *.test.ts            # Vitest test files
├── drizzle/                 # Database schema and migrations
│   └── schema.ts            # Table definitions
├── shared/                  # Shared types and constants
├── .env                     # Environment variables (create from .env.example)
├── package.json             # Dependencies and scripts
└── README.md               # This file
```

## Available Scripts

```bash
# Development
pnpm dev              # Start dev server (hot reload)
pnpm build            # Build for production
pnpm start            # Start production server

# Database
pnpm db:push          # Generate and apply migrations

# Code Quality
pnpm check            # TypeScript type checking
pnpm format           # Format code with Prettier
pnpm test             # Run tests
```

## Email Configuration

The website sends automated welcome emails to studios after registration. See `EMAIL_SETUP.md` for detailed SMTP configuration instructions for:

- Gmail
- SendGrid
- Resend
- Custom SMTP servers

## Admin Access

The first user with `OWNER_OPEN_ID` is automatically assigned the `admin` role. Admins can:

- View all registered studios
- View all signed NDAs
- Export data to CSV
- Access the admin dashboard at `/admin`

To promote additional users to admin, update the `role` field in the `users` table directly via database management tools.

## Authentication

The website uses Manus OAuth for authentication. To set up:

1. Create a Manus account at https://manus.im
2. Create an OAuth application in Manus settings
3. Copy the App ID to `VITE_APP_ID` in `.env`
4. Copy your Open ID to `OWNER_OPEN_ID` in `.env`

## Deployment

This project is designed to be deployed on Manus hosting with built-in support for:

- Custom domains
- SSL certificates
- Database hosting
- Email delivery
- Analytics

For deployment to other platforms (Vercel, Railway, Render), additional configuration may be required.

## Development Notes

### Database Schema

The application uses three main tables:

- `users`: OAuth user accounts with role-based access
- `studios`: Studio registration information
- `ndas`: Signed NDA records with signature data

### tRPC Procedures

All API endpoints are defined in `server/routers.ts`:

- `studio.register`: Register studio and sign NDA
- `studio.list`: List all studios (admin only)
- `nda.sign`: Sign NDA (investors)
- `nda.list`: List all NDAs (admin only)
- `auth.me`: Get current user
- `auth.logout`: Logout user

### Frontend Components

The website uses shadcn/ui components for consistent UI. All components are in `client/src/components/ui/`.

### Animations

Framer Motion is used for smooth animations:

- Page transitions
- Scroll animations
- Hover effects
- Mobile menu transitions

## Troubleshooting

### Database Connection Issues

```bash
# Check database connection
mysql -h localhost -u user -p a7astream

# Verify DATABASE_URL format
DATABASE_URL=mysql://user:password@host:port/database
```

### Email Not Sending

1. Check SMTP credentials in `.env`
2. Enable "Less secure app access" for Gmail
3. Use App Passwords for Gmail with 2FA
4. Check `EMAIL_SETUP.md` for provider-specific instructions

### Port Already in Use

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or change port in server/_core/index.ts
```

## Contributing

See `CONTRIBUTING.md` for development guidelines and contribution process.

## License

MIT

## Support

For questions or issues, contact the development team or open an issue in the repository.
