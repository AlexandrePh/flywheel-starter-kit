# Frontend Application Setup Guide

This guide explains how to set up a Next.js frontend application in the Flywheel project following our standard conventions.

## Project Structure

All frontend applications in this repository follow the **src folder pattern** for better organization and consistency.

### Standard Directory Structure

```
your-app/
├── src/
│   ├── app/              # Next.js App Router pages and layouts
│   │   ├── layout.tsx    # Root layout
│   │   ├── page.tsx      # Home page
│   │   ├── globals.css   # Global styles
│   │   └── api/          # API routes
│   ├── components/       # Reusable React components
│   │   ├── ui/          # UI components (buttons, cards, etc.)
│   │   └── ...          # Feature-specific components
│   ├── lib/             # Utility functions and libraries
│   │   ├── store.ts     # State management (e.g., Zustand)
│   │   ├── db.ts        # Database connections
│   │   └── utils.ts     # Helper functions
│   └── utils/           # Additional utilities (optional)
├── public/              # Static assets
├── next.config.mjs      # Next.js configuration
├── tsconfig.json        # TypeScript configuration
├── tailwind.config.ts   # Tailwind CSS configuration
├── package.json         # Dependencies and scripts
└── postcss.config.js    # PostCSS configuration
```

## Creating a New Frontend Application

### 1. Initial Setup

```bash
# Navigate to your apps directory
cd starter/product/apps/

# Create your app directory
mkdir your-app-name
cd your-app-name

# Initialize package.json
pnpm init
```

### 2. Install Dependencies

```bash
# Core dependencies
pnpm add next@14 react react-dom

# TypeScript
pnpm add -D typescript @types/node @types/react @types/react-dom

# Styling (Tailwind CSS)
pnpm add -D tailwindcss postcss autoprefixer
pnpm add -D tailwindcss-animate class-variance-authority clsx tailwind-merge

# UI Components (Shadcn/ui compatible)
pnpm add @radix-ui/react-dialog @radix-ui/react-label @radix-ui/react-slot lucide-react

# State Management
pnpm add zustand

# Data Fetching
pnpm add @tanstack/react-query @tanstack/react-query-devtools

# Form Handling
pnpm add react-hook-form zod @hookform/resolvers

# Development tools
pnpm add -D eslint eslint-config-next
```

### 3. Configuration Files

#### tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts", "src/**/*.ts", "src/**/*.tsx"],
  "exclude": ["node_modules"]
}
```

#### tailwind.config.ts
```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ["class"],
  content: [
    './src/pages/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      // Add your custom theme extensions here
    },
  },
  plugins: [require("tailwindcss-animate")],
}
export default config
```

#### next.config.mjs
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
}

export default nextConfig
```

#### postcss.config.js
```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

### 4. Create Source Structure

```bash
# Create the src directory structure
mkdir -p src/app src/components/ui src/lib src/utils
```

### 5. Essential Files

#### src/app/layout.tsx
```typescript
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Your App Name',
  description: 'Your app description',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
```

#### src/app/globals.css
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    /* Add more CSS variables as needed */
  }
}
```

#### src/app/page.tsx
```typescript
export default function Home() {
  return (
    <main className="container mx-auto p-8">
      <h1 className="text-4xl font-bold">Welcome to Your App</h1>
    </main>
  )
}
```

### 6. Package.json Scripts

Add these scripts to your package.json:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit"
  }
}
```

## Best Practices

### 1. Component Organization

- Place reusable UI components in `src/components/ui/`
- Create feature-specific component folders (e.g., `src/components/orders/`)
- Use barrel exports for cleaner imports

### 2. State Management

- Use Zustand for client-side state management
- Keep stores in `src/lib/store/` or `src/lib/store.ts`
- Example store structure:

```typescript
// src/lib/store.ts
import { create } from 'zustand'

interface AppStore {
  // State
  count: number
  // Actions
  increment: () => void
  reset: () => void
}

export const useAppStore = create<AppStore>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  reset: () => set({ count: 0 }),
}))
```

### 3. API Integration

- Use Next.js API routes in `src/app/api/`
- Implement data fetching with Tanstack Query
- Keep API utilities in `src/lib/api/`

### 4. Type Safety

- Define types in dedicated files or colocate with features
- Use Zod for runtime validation
- Example schema:

```typescript
// src/lib/schemas/order.ts
import { z } from 'zod'

export const OrderSchema = z.object({
  tenant: z.string().min(1),
  text: z.string().min(1),
})

export type Order = z.infer<typeof OrderSchema>
```

### 5. Import Aliases

Always use the `@/` alias for imports:

```typescript
// Good
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/lib/store'

// Avoid
import { Button } from '../../../components/ui/button'
```

## Environment Variables

Create a `.env.local` file for local development:

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# Redis
REDIS_URL=redis://localhost:6379

# API Keys (if needed)
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Testing

For testing, consider adding:

```bash
# Testing libraries
pnpm add -D @testing-library/react @testing-library/jest-dom jest jest-environment-jsdom

# E2E testing
pnpm add -D playwright @playwright/test
```

## Deployment

The application can be deployed using:

1. **Docker**: Use the provided Dockerfile
2. **Vercel**: Push to GitHub and connect to Vercel
3. **Self-hosted**: Build and run with Node.js

```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

## Troubleshooting

### Common Issues

1. **Import errors after migration to src folder**
   - Update `tsconfig.json` paths to point to `./src/*`
   - Update `tailwind.config.ts` content paths to include `src/`

2. **Type errors**
   - Run `pnpm type-check` to identify issues
   - Ensure all dependencies have type definitions

3. **Styling not applied**
   - Check that Tailwind content paths include all component locations
   - Verify PostCSS configuration is correct

## Migration Guide

If you have an existing Next.js app without the src folder pattern:

1. Create the `src` directory
2. Move `app`, `components`, `lib` folders into `src/`
3. Update `tsconfig.json` paths
4. Update `tailwind.config.ts` content paths
5. Test all imports and functionality

## Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Shadcn/ui Components](https://ui.shadcn.com/)
- [Zustand Documentation](https://docs.pmnd.rs/zustand/getting-started/introduction)
- [Tanstack Query Documentation](https://tanstack.com/query/latest)