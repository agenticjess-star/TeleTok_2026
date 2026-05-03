# TikTok Transcriber

## Overview

TikTok Transcriber is a comprehensive web application that converts TikTok video content into readable, structured text. The system not only transcribes speech from videos but also uses AI to analyze and format the content into valuable, searchable reference material. Users can input TikTok URLs to receive both raw transcriptions and AI-enhanced formatted versions with content categorization, key takeaways, and organized structure based on content type (tutorials, reviews, lists, etc.).

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (August 27, 2025)

✓ Completed mobile-first redesign with glacier purple/salmon theme
✓ Renamed to "TTT" with streamlined mobile header and hamburger menu  
✓ Applied Material Design elevation with glass-morphism effects
✓ Improved transcription flow - loading states are now central and results prominently displayed
✓ Added "Transcribe Another Video" button after successful transcription
✓ Session history only shows when no active transcription is in progress
✓ Created collapsible Help drawer for tips and FAQ (moved from main page)
✓ Enhanced LoadingIndicator with glacier theme and better progress visualization
✓ Fixed import issues and button styling throughout the application

## Project Portability

### Authentication & Database Setup
The project uses Supabase for authentication and PostgreSQL for data storage:

**Current Setup:**
- Supabase Auth: Handles user registration, login, and session management
- Supabase Database: PostgreSQL hosted on Supabase platform
- Environment variables: SUPABASE_URL and SUPABASE_ANON_KEY required

**Portability Options:**
1. **Supabase Migration**: Project can be moved between Supabase projects by updating environment variables
2. **Self-hosted Database**: Can migrate to any PostgreSQL instance with minimal code changes
3. **Alternative Auth**: Supabase Auth can be replaced with other providers (Auth0, Firebase Auth, etc.)

**Required Environment Variables:**
- SUPABASE_URL: Your Supabase project URL
- SUPABASE_ANON_KEY: Your Supabase anon key
- GOOGLE_AI_API_KEY: For AI formatting (optional, has fallback)
- ASSEMBLYAI_API_KEY: For speech-to-text transcription

**Database Schema:** 
Managed through Drizzle ORM with migration files, making database setup portable across environments.

## System Architecture

### Frontend Architecture
The frontend is built with React and TypeScript, utilizing a modern component-based architecture with the following key decisions:

- **React with TypeScript**: Chosen for type safety and developer experience
- **Vite**: Selected as the build tool for fast development and optimized production builds
- **Tailwind CSS with shadcn/ui**: Provides a consistent design system with pre-built components
- **TanStack Query**: Handles data fetching, caching, and state management for API calls
- **Wouter**: Lightweight routing solution instead of React Router for minimal bundle size
- **Context API**: Used for authentication state management across the application

The frontend follows a modular structure with separate pages for home transcription, archive view, content grouping, and account management. Components are organized by feature with shared UI components in a dedicated directory.

### Backend Architecture
The backend uses Express.js with TypeScript in an ESM module setup:

- **Express.js**: Chosen for its simplicity and extensive middleware ecosystem
- **ESM Modules**: Modern JavaScript module system for better compatibility
- **Modular Route Structure**: Separate route files for authentication and transcription logic
- **Error Handling**: Comprehensive error handling with detailed user feedback
- **File Processing**: Temporary file management with automatic cleanup for audio processing

### Database Design
The system uses PostgreSQL with Drizzle ORM for type-safe database operations:

- **Users Table**: Stores user authentication data with onboarding and premium status flags
- **Transcriptions Table**: Contains video URLs, raw transcripts, formatted content, and metadata
- **Referential Integrity**: Foreign key relationships with cascade deletion for data consistency

### AI Processing Pipeline
The application implements a multi-layered AI approach for content processing:

- **Primary AI Formatter**: Google's Gemini AI analyzes transcripts and formats them based on content type
- **Fallback Formatter**: Local pattern-based formatter when AI services are unavailable
- **Content Analysis**: Automatic categorization, tag generation, and key takeaway extraction
- **Error Recovery**: Graceful degradation when AI services fail

### Authentication System
Supabase Auth integration provides secure user management:

- **Supabase Auth**: Handles user registration, login, and session management
- **JWT Tokens**: Secure authentication with automatic token refresh
- **User Profiles**: Extended user data stored in application database
- **Onboarding Flow**: First-time user experience with welcome modals

### Video Processing Workflow
The transcription pipeline processes TikTok videos through multiple stages:

1. **URL Validation**: Flexible regex patterns to handle various TikTok URL formats
2. **Video Download**: yt-dlp integration for reliable TikTok video extraction
3. **Audio Extraction**: FFmpeg processing to convert video to audio format
4. **Transcription**: AssemblyAI speech-to-text with error handling and retries
5. **AI Formatting**: Content analysis and structured formatting
6. **Storage**: Database persistence with metadata and search capabilities

## Payment Processing (Stripe)

Stripe integration is set up using direct API keys (not Replit's Stripe connector — the user dismissed it).

**Required secrets:**
- `STRIPE_SECRET_KEY` — Stripe secret key (`sk_test_...` or `sk_live_...`)
- `STRIPE_PUBLISHABLE_KEY` — Stripe publishable key (`pk_test_...` or `pk_live_...`)
- `STRIPE_WEBHOOK_SECRET` — Webhook signing secret (optional but recommended for production)

**After adding keys:**
1. Run `npx tsx scripts/seed-products.ts` to create the Pro Plan product in Stripe
2. The Stripe schema is auto-migrated on server startup via `stripe-replit-sync`

**Key files:**
- `server/stripeClient.ts` — Stripe client using `STRIPE_SECRET_KEY`
- `server/stripeService.ts` — Checkout, portal, product queries
- `server/stripeRoutes.ts` — API routes: `/api/stripe/products`, `/api/stripe/checkout`, `/api/stripe/portal`
- `server/webhookHandlers.ts` — Webhook processing
- `scripts/seed-products.ts` — Creates Pro Plan product in Stripe
- `client/src/hooks/use-checkout.ts` — Frontend checkout hook
- `client/src/hooks/use-products.ts` — Frontend product/price fetching

## External Dependencies

### Core Services
- **AssemblyAI**: Primary speech-to-text transcription service for high-quality audio processing
- **Google Gemini AI**: Content analysis and formatting service for intelligent text structuring
- **Supabase**: Authentication service and database hosting platform
- **Neon Database**: PostgreSQL database provider for production data storage

### Development Tools
- **yt-dlp**: Python-based tool for downloading TikTok videos (requires system installation)
- **FFmpeg**: Audio/video processing library for extracting audio from video files
- **Drizzle ORM**: Type-safe database toolkit for PostgreSQL operations
- **Vite**: Build tool and development server for the React frontend

### UI and Styling
- **Radix UI**: Unstyled, accessible UI primitives for component foundation
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **shadcn/ui**: Pre-built component library built on Radix UI and Tailwind

### Utility Libraries
- **date-fns**: Date manipulation and formatting library
- **Axios**: HTTP client for API requests
- **Zod**: Schema validation for form inputs and API responses
- **React Hook Form**: Form handling with validation integration