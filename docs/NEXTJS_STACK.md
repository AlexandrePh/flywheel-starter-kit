# Next.js Technology Stack Documentation

This document outlines the complete technology stack used for Next.js applications in the Flywheel project, including core technologies, libraries, patterns, and best practices.

## Core Stack Overview

Our Next.js applications are built with a modern, production-ready stack optimized for developer experience and AI-assisted development.

### Foundation
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript (strict mode)
- **Package Manager**: pnpm
- **Node Version**: 20+ LTS

## Frontend Technologies

### UI Framework & Styling
- **CSS Framework**: Tailwind CSS 3.4+
  - Utility-first CSS approach
  - Custom design tokens in `tailwind.config.ts`
  - Automatic class sorting with prettier plugin

- **Component Library**: Shadcn/ui compatible components
  - Radix UI primitives for accessibility
  - Customizable component system in `src/components/ui/`
  - Copy-paste component architecture

- **Animation**:
  - `tailwindcss-animate` for CSS animations
  - Framer Motion (optional for complex animations)

- **Icons**:
  - Lucide React (primary icon library)
  - Hero Icons (alternative)

### State Management
- **Client State**: Zustand 4.5+
  - Simple, lightweight state management
  - TypeScript first
  - DevTools support
  - Located in `src/lib/store.ts` or `src/lib/stores/`

- **Server State**: Tanstack Query (React Query) 5+
  - Data fetching and caching
  - Optimistic updates
  - Background refetching
  - DevTools for debugging

### Form Handling
- **Form Library**: React Hook Form 7+
  - Performance optimized
  - Built-in validation
  - TypeScript support

- **Validation**: Zod 3+
  - Schema-first validation
  - TypeScript type inference
  - Runtime type checking
  - Integration with React Hook Form via `@hookform/resolvers`

### Data Fetching
- **REST API**: Native fetch with Next.js extensions
  - App Router data fetching patterns
  - Server Components for initial data
  - Client Components with Tanstack Query

- **Real-time**: Server-Sent Events (SSE)
  - EventSource API for real-time updates
  - Fallback to polling when needed

## Backend Technologies (within Next.js)

### API Routes
- **Location**: `src/app/api/`
- **Pattern**: Route handlers with Next.js 14 App Router
- **Response**: NextResponse for standardized API responses

### Database
- **PostgreSQL**: Primary database
  - Connection via `pg` library
  - Connection pooling
  - Migrations in `infra/migrate.sql`

- **Redis**: Caching and real-time features
  - Redis Streams for event streaming
  - Pub/Sub for real-time updates
  - Session management

### Authentication (when needed)
- **NextAuth.js** (Auth.js) - Recommended
- **Clerk** - Alternative for rapid development
- **Custom JWT** - For specific requirements

## Development Tools

### Code Quality
- **TypeScript**: Strict mode configuration
  ```json
  {
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  }
  ```

- **ESLint**: Next.js recommended config
  - `eslint-config-next`
  - Custom rules for consistency

- **Prettier**: Code formatting
  - Tailwind CSS plugin for class sorting
  - Consistent formatting rules

### Build Tools
- **Bundler**: Webpack 5 (via Next.js)
- **Compiler**: SWC (default Next.js compiler)
- **PostCSS**: For Tailwind CSS processing

### Testing (Recommended)
- **Unit Testing**: Jest + React Testing Library
- **E2E Testing**: Playwright
- **Component Testing**: Storybook (optional)

## Project Structure

### Folder Organization
```
src/
├── app/                 # App Router pages, layouts, and API routes
│   ├── (routes)/       # Route groups
│   ├── api/            # API endpoints
│   ├── layout.tsx      # Root layout
│   └── globals.css     # Global styles
├── components/         # React components
│   ├── ui/            # Reusable UI components
│   └── features/      # Feature-specific components
├── lib/               # Core libraries and utilities
│   ├── api/           # API client functions
│   ├── db/            # Database utilities
│   ├── store/         # State management
│   └── utils.ts       # Helper functions
├── hooks/             # Custom React hooks
├── types/             # TypeScript type definitions
└── schemas/           # Zod schemas
```

### Import Aliases
- **Base Path**: `@/` maps to `src/`
- **Usage**:
  ```typescript
  import { Button } from '@/components/ui/button'
  import { useStore } from '@/lib/store'
  ```

## Configuration Files

### Essential Configs

#### next.config.mjs
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
  images: {
    domains: ['your-cdn.com'],
  },
}

export default nextConfig
```

#### tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "strict": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*.ts", "src/**/*.tsx"],
  "exclude": ["node_modules"]
}
```

#### tailwind.config.ts
```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ["class"],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Custom theme extensions
    },
  },
  plugins: [require("tailwindcss-animate")],
}
```

## Package Dependencies

### Core Dependencies
```json
{
  "dependencies": {
    "next": "^14.1.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "typescript": "^5.3.3"
  }
}
```

### UI & Styling
```json
{
  "dependencies": {
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-label": "^2.0.2",
    "@radix-ui/react-slot": "^1.0.2",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "lucide-react": "^0.312.0",
    "tailwind-merge": "^2.2.0",
    "tailwindcss-animate": "^1.0.7"
  },
  "devDependencies": {
    "tailwindcss": "^3.4.1",
    "autoprefixer": "^10.4.17",
    "postcss": "^8.4.33"
  }
}
```

### State & Data Management
```json
{
  "dependencies": {
    "@tanstack/react-query": "^5.17.19",
    "@tanstack/react-query-devtools": "^5.17.19",
    "zustand": "^4.4.7"
  }
}
```

### Forms & Validation
```json
{
  "dependencies": {
    "react-hook-form": "^7.48.2",
    "@hookform/resolvers": "^3.3.4",
    "zod": "^3.22.4"
  }
}
```

### Backend Integration
```json
{
  "dependencies": {
    "pg": "^8.11.3",
    "redis": "^4.6.12",
    "uuid": "^9.0.1"
  }
}
```

## Development Workflow

### Local Development
```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Run production build
pnpm start

# Type checking
pnpm type-check

# Linting
pnpm lint
```

### Environment Variables
```env
# .env.local
DATABASE_URL=postgresql://user:pass@localhost:5432/db
REDIS_URL=redis://localhost:6379
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Performance Optimizations

### Next.js Specific
- Server Components by default
- Client Components only when needed
- Image optimization with next/image
- Font optimization with next/font
- Automatic code splitting
- API route caching

### React Patterns
- Memo for expensive computations
- useMemo and useCallback for optimization
- Lazy loading with dynamic imports
- Suspense boundaries for streaming

## Security Best Practices

### Environment Variables
- Never expose sensitive keys to client
- Use `NEXT_PUBLIC_` prefix for client-side vars
- Validate all environment variables at runtime

### API Security
- Input validation with Zod
- Rate limiting on API routes
- CORS configuration
- SQL injection prevention with parameterized queries

### Authentication
- Secure session management
- JWT best practices
- HTTPS only in production

## Deployment

### Recommended Platforms
1. **Vercel** - Zero-config deployment
2. **AWS Amplify** - Full AWS integration
3. **Docker** - Self-hosted options
4. **Railway** - Simple deployment

### Build Optimization
- Static generation where possible
- ISR (Incremental Static Regeneration) for dynamic content
- Edge runtime for performance-critical routes

## Monitoring & Analytics

### Recommended Tools
- **Vercel Analytics** - Performance monitoring
- **Sentry** - Error tracking
- **PostHog** - Product analytics
- **Datadog** - Full-stack monitoring

## AI-Optimized Patterns

### Code Organization
- Consistent file naming conventions
- Clear component boundaries
- Explicit type definitions
- Self-documenting code structure

### Documentation
- Inline JSDoc comments for complex logic
- README files for feature modules
- Type definitions as documentation

### Best Practices for AI Development
1. Use descriptive variable and function names
2. Keep components small and focused
3. Maintain consistent patterns across the codebase
4. Use TypeScript for better AI code understanding
5. Follow the src folder pattern for all projects

## Migration Guide

### From Pages Router to App Router
See [Next.js App Router Migration](https://nextjs.org/docs/app/building-your-application/upgrading/app-router-migration)

### From JavaScript to TypeScript
1. Rename files from `.js` to `.ts` or `.tsx`
2. Add type definitions gradually
3. Enable strict mode incrementally
4. Use `@types/` packages for libraries

## Resources

### Official Documentation
- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

### Community Resources
- [Shadcn/ui Components](https://ui.shadcn.com)
- [Tanstack Query Docs](https://tanstack.com/query)
- [Zustand Documentation](https://docs.pmnd.rs/zustand)
- [React Hook Form](https://react-hook-form.com)

### Learning Resources
- [Next.js Learn Course](https://nextjs.org/learn)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/)
- [Tailwind CSS Best Practices](https://tailwindcss.com/docs/best-practices)

## Version Support

### Minimum Versions
- Node.js: 20.0.0+
- pnpm: 8.0.0+
- Next.js: 14.0.0+
- React: 18.2.0+
- TypeScript: 5.0.0+

### LTS Policy
- Always use Node.js LTS versions
- Update Next.js minor versions regularly
- Security patches applied immediately
- Major version upgrades evaluated quarterly

## Conclusion

This stack provides a robust, scalable, and developer-friendly foundation for building modern web applications. It's optimized for:

- **Developer Experience**: Fast refresh, TypeScript, great tooling
- **Performance**: Server Components, optimized bundles
- **Maintainability**: Clear structure, type safety
- **AI Development**: Consistent patterns, clear documentation
- **Production Ready**: Battle-tested technologies

For specific implementation details, refer to the [Frontend Setup Guide](./FRONTEND_SETUP.md) and example applications in the repository.