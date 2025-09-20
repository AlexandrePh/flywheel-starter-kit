# Next.js Stack Quick Reference

## Core Stack at a Glance

### Foundation
- **Next.js 14+** (App Router)
- **TypeScript** (strict mode)
- **pnpm** package manager
- **Node.js 20+** LTS

### UI & Styling
- **Tailwind CSS** - Utility-first CSS
- **Shadcn/ui** - Component system
- **Radix UI** - Accessible primitives
- **Lucide React** - Icons

### State Management
- **Zustand** - Client state
- **Tanstack Query** - Server state

### Forms & Validation
- **React Hook Form** - Form handling
- **Zod** - Schema validation

### Data Layer
- **PostgreSQL** - Primary database
- **Redis** - Caching & real-time

### Development
- **ESLint** - Linting
- **Prettier** - Formatting
- **SWC** - Fast compilation

## Standard Project Structure

```
src/
├── app/          # Pages & API routes
├── components/   # React components
│   └── ui/      # Reusable UI components
├── lib/         # Utilities & stores
├── hooks/       # Custom React hooks
├── types/       # TypeScript types
└── schemas/     # Zod schemas
```

## Essential Commands

```bash
# Development
pnpm dev         # Start dev server
pnpm build       # Build for production
pnpm start       # Run production build
pnpm lint        # Run linter
pnpm type-check  # Check TypeScript

# Package Management
pnpm add [package]        # Add dependency
pnpm add -D [package]     # Add dev dependency
pnpm update              # Update dependencies
```

## Key Configuration Files

- `next.config.mjs` - Next.js configuration
- `tsconfig.json` - TypeScript configuration
- `tailwind.config.ts` - Tailwind CSS configuration
- `.env.local` - Environment variables

## Import Alias

Use `@/` to import from `src/`:
```typescript
import { Button } from '@/components/ui/button'
import { useStore } from '@/lib/store'
```

## Quick Start New Project

```bash
# 1. Create directory
mkdir my-app && cd my-app

# 2. Initialize
pnpm init

# 3. Install core deps
pnpm add next@14 react react-dom
pnpm add -D typescript @types/react @types/node

# 4. Create src structure
mkdir -p src/app src/components/ui src/lib

# 5. Add config files (copy from templates)
# 6. Run dev server
pnpm dev
```

## Common Patterns

### Server Component (default)
```tsx
// src/app/page.tsx
export default async function Page() {
  const data = await fetch('...')
  return <div>{data}</div>
}
```

### Client Component
```tsx
// src/components/counter.tsx
'use client'

import { useState } from 'react'

export function Counter() {
  const [count, setCount] = useState(0)
  return <button onClick={() => setCount(count + 1)}>{count}</button>
}
```

### API Route
```tsx
// src/app/api/hello/route.ts
import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({ message: 'Hello' })
}
```

### Zustand Store
```tsx
// src/lib/store.ts
import { create } from 'zustand'

export const useStore = create((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
}))
```

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://localhost:5432/db

# Redis
REDIS_URL=redis://localhost:6379

# Public (client-side)
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Deployment Checklist

- [ ] Environment variables configured
- [ ] Build succeeds (`pnpm build`)
- [ ] TypeScript has no errors
- [ ] Database migrations run
- [ ] Redis connection configured
- [ ] Error tracking setup (Sentry)
- [ ] Analytics configured

## Resources

- [Full Stack Documentation](./NEXTJS_STACK.md)
- [Setup Guide](./FRONTEND_SETUP.md)
- [Next.js Docs](https://nextjs.org/docs)
- [Example Apps](../product/apps/)