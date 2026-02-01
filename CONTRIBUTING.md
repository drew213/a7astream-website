# Contributing to A7Astream Website

Thank you for your interest in contributing to the A7Astream pre-launch website! This document provides guidelines and instructions for developers.

## Development Workflow

### Getting Started

1. **Fork and Clone**
   ```bash
   git clone <your-fork-url>
   cd a7astream-website
   ```

2. **Install Dependencies**
   ```bash
   pnpm install
   ```

3. **Configure Environment**
   - Copy environment variables from the deployment or create your own
   - See README.md for required variables
   - Contact the team for OAuth credentials if needed

4. **Setup Database**
   ```bash
   pnpm db:push
   ```

5. **Start Development**
   ```bash
   pnpm dev
   ```

### Development Loop

The project follows a **four-touch-point workflow**:

1. **Update Schema** (`drizzle/schema.ts`)
   - Define or modify database tables
   - Run `pnpm db:push` to apply changes

2. **Add Database Helpers** (`server/db.ts`)
   - Create query functions that return raw Drizzle results
   - Keep business logic in procedures, not in helpers

3. **Create tRPC Procedures** (`server/routers.ts`)
   - Define API endpoints using `publicProcedure` or `protectedProcedure`
   - Use Zod for input validation
   - Call database helpers from step 2

4. **Build Frontend** (`client/src/pages/*.tsx`)
   - Use `trpc.*.useQuery` for data fetching
   - Use `trpc.*.useMutation` for data updates
   - Leverage shadcn/ui components for consistency

5. **Write Tests** (`server/*.test.ts`)
   - Create vitest tests for all procedures
   - Test success and error cases
   - Run `pnpm test` to verify

## Code Style

### TypeScript

- Use TypeScript for all code
- Enable strict mode
- Avoid `any` types
- Use Zod for runtime validation

### React

- Use functional components with hooks
- Prefer composition over inheritance
- Keep components focused and small
- Use custom hooks for reusable logic

### Naming Conventions

- **Files**: PascalCase for components (`Home.tsx`), camelCase for utilities (`email.ts`)
- **Components**: PascalCase (`StudioRegistration`)
- **Functions**: camelCase (`getUserById`)
- **Constants**: UPPER_SNAKE_CASE (`SMTP_HOST`)
- **CSS Classes**: Use Tailwind utilities, avoid custom CSS

### Code Organization

```
client/src/
├── components/ui/     # shadcn/ui components (don't modify)
├── components/        # Custom reusable components
├── pages/            # Page-level components (one per route)
├── hooks/            # Custom React hooks
├── lib/              # Utilities and tRPC client
└── contexts/         # React contexts

server/
├── _core/            # Framework code (don't modify unless necessary)
├── db.ts             # Database query helpers
├── routers.ts        # tRPC procedures
├── email.ts          # Email service
└── *.test.ts         # Test files
```

## Frontend Guidelines

### Using tRPC

```tsx
// Query data
const { data, isLoading, error } = trpc.studio.list.useQuery();

// Mutate data with optimistic updates
const utils = trpc.useUtils();
const mutation = trpc.studio.register.useMutation({
  onMutate: async (newData) => {
    // Cancel outgoing refetches
    await utils.studio.list.cancel();
    
    // Snapshot previous value
    const previous = utils.studio.list.getData();
    
    // Optimistically update
    utils.studio.list.setData(undefined, (old) => [...old, newData]);
    
    return { previous };
  },
  onError: (err, newData, context) => {
    // Rollback on error
    utils.studio.list.setData(undefined, context.previous);
  },
  onSettled: () => {
    // Refetch after error or success
    utils.studio.list.invalidate();
  },
});
```

### Using shadcn/ui Components

```tsx
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

<Button variant="default" size="lg">
  Click Me
</Button>

<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>
    Content here
  </CardContent>
</Card>
```

### Animations with Framer Motion

```tsx
import { motion } from "framer-motion";

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
>
  Content
</motion.div>
```

## Backend Guidelines

### Creating tRPC Procedures

```typescript
// Public procedure (no auth required)
publicProcedure
  .input(z.object({ email: z.string().email() }))
  .query(async ({ input }) => {
    return await getStudioByEmail(input.email);
  }),

// Protected procedure (auth required)
protectedProcedure
  .input(z.object({ name: z.string() }))
  .mutation(async ({ ctx, input }) => {
    // ctx.user is available and typed
    return await createStudio({ ...input, userId: ctx.user.id });
  }),

// Admin-only procedure
protectedProcedure
  .use(({ ctx, next }) => {
    if (ctx.user.role !== 'admin') {
      throw new TRPCError({ code: 'FORBIDDEN' });
    }
    return next({ ctx });
  })
  .query(async () => {
    return await getAllStudios();
  }),
```

### Database Queries

```typescript
// In server/db.ts
export async function getStudioByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db
    .select()
    .from(studios)
    .where(eq(studios.email, email))
    .limit(1);
    
  return result[0];
}
```

### Writing Tests

```typescript
import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";

describe("studio.register", () => {
  it("should register studio with valid data", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.studio.register({
      companyName: "Test Studio",
      email: "test@studio.com",
      // ... other fields
    });
    
    expect(result.success).toBe(true);
  });
  
  it("should reject invalid email", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    
    await expect(
      caller.studio.register({ email: "invalid" })
    ).rejects.toThrow();
  });
});
```

## Design System

### Colors

The website uses the A7A brand colors:

- **Primary Red**: `#C8102E` (main brand color)
- **White**: `#FFFFFF` (text and backgrounds)
- **Grays**: Tailwind default grays for text and borders

### Typography

- **Headings**: Bold, large sizes with tight leading
- **Body**: Base size 16px, line-height 1.6
- **Mobile**: Scale down by 1-2 sizes on small screens

### Spacing

- Use Tailwind spacing scale (4px increments)
- Mobile: Reduce spacing by 25-50%
- Container: Auto-centered with responsive padding

### Components

- Use shadcn/ui components for consistency
- Customize via Tailwind classes, not custom CSS
- Keep animations subtle and performant

## Testing

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test --watch

# Run specific test file
pnpm test server/studio.test.ts
```

### Test Coverage

- All tRPC procedures must have tests
- Test both success and error cases
- Test authentication and authorization
- Test input validation

### Writing Good Tests

- Use descriptive test names
- Test one thing per test
- Mock external dependencies
- Clean up after tests

## Pull Request Process

1. **Create a Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make Changes**
   - Follow code style guidelines
   - Write tests for new features
   - Update documentation if needed

3. **Test Locally**
   ```bash
   pnpm test
   pnpm check
   pnpm format
   ```

4. **Commit Changes**
   ```bash
   git add .
   git commit -m "feat: add studio registration feature"
   ```
   
   Use conventional commits:
   - `feat:` New feature
   - `fix:` Bug fix
   - `docs:` Documentation
   - `style:` Code style
   - `refactor:` Code refactoring
   - `test:` Tests
   - `chore:` Maintenance

5. **Push and Create PR**
   ```bash
   git push origin feature/your-feature-name
   ```
   
   Then create a pull request on GitHub with:
   - Clear description of changes
   - Screenshots for UI changes
   - Link to related issues

6. **Code Review**
   - Address review comments
   - Keep PR focused and small
   - Rebase if needed

## Common Tasks

### Adding a New Page

1. Create component in `client/src/pages/NewPage.tsx`
2. Add route in `client/src/App.tsx`
3. Update navigation if needed
4. Test responsive design

### Adding a New API Endpoint

1. Define input schema with Zod
2. Create database helper in `server/db.ts`
3. Add procedure in `server/routers.ts`
4. Write tests in `server/*.test.ts`
5. Use in frontend with `trpc.*.useQuery/useMutation`

### Adding a New Database Table

1. Define schema in `drizzle/schema.ts`
2. Run `pnpm db:push`
3. Add query helpers in `server/db.ts`
4. Export types for use in procedures

### Sending Emails

1. Use `sendEmail()` from `server/email.ts`
2. Provide HTML template
3. Test with real SMTP credentials
4. Handle errors gracefully

## Troubleshooting

### Common Issues

**TypeScript Errors**
```bash
pnpm check  # Check for type errors
```

**Database Connection**
- Verify DATABASE_URL in environment
- Check database is running
- Ensure tables are created (`pnpm db:push`)

**Email Not Sending**
- Check SMTP credentials
- See EMAIL_SETUP.md for provider setup
- Test with a simple email first

**Port Already in Use**
```bash
lsof -ti:3000 | xargs kill -9
```

## Resources

- [tRPC Documentation](https://trpc.io)
- [Drizzle ORM Documentation](https://orm.drizzle.team)
- [shadcn/ui Documentation](https://ui.shadcn.com)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [Framer Motion Documentation](https://www.framer.com/motion)

## Questions?

If you have questions or need help:

1. Check existing documentation (README.md, EMAIL_SETUP.md)
2. Search existing issues
3. Ask in team chat
4. Create a new issue with details

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
