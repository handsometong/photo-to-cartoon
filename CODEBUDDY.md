# CODEBUDDY.md

This file provides guidance to CodeBuddy Code when working with this AI photo-to-cartoon conversion application.

## Development Commands

- **Development**: `npm run dev` - Starts Next.js development server on http://localhost:3000
- **Express Server**: `npm run dev:server` - Starts Express.js API server on http://localhost:3001  
- **Build**: `npm run build` - Builds Next.js application for production
- **Lint**: `npm run lint` - Runs Next.js ESLint checks
- **Deploy Dev**: `npm run deploy` - Builds and deploys to Cloudflare Pages (dev environment)
- **Deploy Production**: `npm run deploy:production` - Builds and deploys to production
- **Cloudflare Dev**: `wrangler pages dev out` - Local Cloudflare Pages development

## Project Architecture

This is a hybrid photo-to-cartoon conversion application with dual server architecture:

### Tech Stack
- **Frontend**: Next.js 15 with React 19, TypeScript, Tailwind CSS
- **UI Components**: Custom Tailwind CSS components
- **Backend**: Express.js server for file handling and Volcengine API integration
- **File Upload**: Multer with 10MB limit (JPEG/PNG/WEBP support)
- **Deployment**: Cloudflare Workers/Pages with R2 bucket storage
- **Internationalization**: English/Chinese with dynamic language loading

### Dual Server Architecture

#### Next.js Frontend (Port 3000)
- **App Router**: Uses `app/` directory structure with Server Components
- **Static Export**: Configured for Cloudflare Pages deployment (`output: 'export'`)
- **API Proxy**: Development requests to `/api/*` proxy to Express server at localhost:3001
- **Internationalization**: Route-based i18n with `/` (English) and `/zh` (Chinese)

#### Express.js Backend (Port 3001)
- **File Operations**: Handles image uploads via Multer to `uploads/` directory
- **Volcengine Integration**: Cartoon conversion using Volcengine CV API
- **API Endpoints**: Upload, convert, styles, health check, and task status
- **CORS Enabled**: Allows cross-origin requests for frontend integration

### Key Architecture Patterns

#### Component Structure
- `components/`: Business logic components (mix of JSX/TSX files)
- `app/`: Next.js App Router with layout.tsx and page.tsx structure
- `locales/`: Language files (en.json, zh.json) for i18n support

#### API Integration
- **Volcengine CV API**: Real cartoon conversion with base64 image processing
- **File Management**: Local uploads directory with automatic cleanup
- **Error Handling**: Comprehensive error responses with timestamps
- **Task Management**: Async task processing with status polling

#### Configuration Notes
- **TypeScript**: Strict mode with path aliases (`@/*` maps to root)
- **Next.js Config**: Disables ESLint/TypeScript build errors for deployment flexibility
- **Cloudflare**: Configured for Pages deployment with R2 bucket bindings
- **Environment Variables**: Volcengine API credentials via `.env.local`

### Optimized Project Structure

The project has been optimized to remove unused dependencies and components:

- **Removed**: All shadcn/ui components and Radix UI dependencies (unused)
- **Removed**: Duplicate API implementations and legacy files
- **Removed**: Build artifacts and cache directories
- **Kept**: Essential components for photo-to-cartoon functionality
- **Dependencies**: Reduced from 40+ to 16 essential packages

### Development Workflow

1. **Local Development**: Run both `npm run dev` (Next.js) and `npm run dev:server` (Express) simultaneously
2. **API Testing**: Express server handles all `/api/*` endpoints during development
3. **Build Process**: Next.js exports static files to `out/` directory for Cloudflare deployment
4. **Deployment**: Wrangler deploys static frontend while Cloudflare Workers handle API functions

### Important Files
- `server.js`: Express server with Volcengine API integration and file handling
- `lib/volcengine-api.js`: Volcengine CV API wrapper functions
- `next.config.mjs`: Next.js configuration with API proxy and export settings
- `wrangler.toml`: Cloudflare deployment configuration with R2 bucket bindings
- `components/ImageConverter.tsx`: Main conversion UI component