# WanderLust - Travel Booking Platform

## Overview

WanderLust is a full-stack travel booking application that allows users to discover destinations, book trips, and leave reviews. The platform features an interactive map interface, destination browsing with search functionality, user authentication via Replit Auth, and booking management. Built with a React frontend and Express backend, it uses PostgreSQL for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight router)
- **State Management**: TanStack Query (React Query) for server state
- **Styling**: Tailwind CSS with CSS variables for theming
- **UI Components**: shadcn/ui component library (Radix UI primitives)
- **Build Tool**: Vite with HMR support
- **Maps**: Leaflet with react-leaflet for interactive map displays

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: REST API with typed routes defined in `shared/routes.ts`
- **Validation**: Zod schemas for request/response validation
- **Authentication**: Replit Auth (OpenID Connect) with Passport.js
- **Session Management**: Express-session with connect-pg-simple for PostgreSQL session storage

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` defines all database tables
- **Tables**:
  - `destinations`: Travel destinations with location, pricing, and images
  - `reviews`: User reviews linked to destinations
  - `bookings`: User trip bookings with date ranges
  - `users`: User profiles (managed by Replit Auth)
  - `sessions`: Session storage for authentication

### Code Organization
- `client/`: React frontend application
  - `src/components/`: Reusable UI components
  - `src/pages/`: Route page components
  - `src/hooks/`: Custom React hooks for data fetching
- `server/`: Express backend
  - `routes.ts`: API route handlers
  - `storage.ts`: Database access layer
  - `replit_integrations/auth/`: Authentication setup
- `shared/`: Code shared between frontend and backend
  - `schema.ts`: Drizzle database schemas and Zod validation
  - `routes.ts`: API route definitions with type safety

### Build and Development
- **Development**: `npm run dev` runs the Vite dev server with Express backend
- **Production Build**: `npm run build` creates optimized bundles using esbuild for server and Vite for client
- **Database Migrations**: `npm run db:push` uses Drizzle Kit to sync schema

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management

### Authentication
- **Replit Auth**: OpenID Connect provider for user authentication
- **Environment Variables Required**:
  - `DATABASE_URL`: PostgreSQL connection string
  - `SESSION_SECRET`: Secret for session encryption
  - `ISSUER_URL`: Replit OIDC issuer (defaults to https://replit.com/oidc)
  - `REPL_ID`: Replit environment identifier

### Third-Party Services
- **OpenStreetMap**: Map tiles via Leaflet for destination maps
- **Google Fonts**: DM Sans and Outfit font families

### Key NPM Packages
- `@tanstack/react-query`: Async state management
- `drizzle-orm` / `drizzle-zod`: Database ORM with Zod integration
- `react-leaflet`: React bindings for Leaflet maps
- `date-fns`: Date manipulation utilities
- `wouter`: Lightweight React router
- `passport` / `openid-client`: Authentication handling