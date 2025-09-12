# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- **Development**: `npm run dev` - Starts Next.js development server on http://localhost:3000
- **Build**: `npm run build` - Builds the Next.js application for production
- **Lint**: `npm run lint` - Runs Next.js ESLint checks
- **Start**: `npm run start` - Starts production server
- **Deployment**: `wrangler deploy` - Deploys to Cloudflare Workers

## Project Architecture

This is a hybrid photo-to-cartoon conversion website with both Next.js frontend and Express.js backend components:

### Tech Stack
- **Frontend**: Next.js 15 with React 19, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui with Radix UI primitives
- **Backend**: Express.js server for API endpoints and file handling
- **File Upload**: Multer for handling image uploads (10MB limit, JPEG/PNG/WEBP)
- **Deployment**: Cloudflare Workers/Pages via Wrangler
- **Internationalization**: English/Chinese with dynamic language loading

### Key Architecture Details

#### Dual Server Setup
- **Next.js App** (`app/` directory): Modern React Server Components architecture
- **Express Server** (`server.js`): Handles file uploads, API endpoints, and serves static content
- Both can run simultaneously during development

#### File Structure Patterns
- `components/`: Reusable React components (JSX/TSX mix)
- `components/ui/`: shadcn/ui components following strict conventions
- `app/`: Next.js App Router structure with `layout.tsx` and `page.tsx`
- `locales/`: Language files (`en.json`, `zh.json`) for i18n
- `public/`: Static assets including style thumbnails and placeholders

#### API Endpoints (Express)
- `POST /api/upload` - Image upload with validation
- `POST /api/convert` - Cartoon conversion (currently mock implementation)
- `GET /api/styles` - Returns available cartoon styles
- `GET /api/health` - Health check
- Language routing: `/` (English), `/zh` (Chinese)

#### Configuration Notes
- TypeScript strict mode enabled with path aliases (`@/*` maps to root)
- Next.js config disables ESLint/TypeScript build errors for deployment flexibility
- Cloudflare Workers configuration in `wrangler.toml` with production routes
- shadcn/ui configured with "new-york" style and Lucide icons

#### Component Libraries
- Uses comprehensive Radix UI component set via shadcn/ui
- Geist font family (Sans/Mono) loaded in layout
- Tailwind CSS with custom variables and animations
- Form handling via React Hook Form with Zod validation

When modifying this codebase, note the JSX/TSX file mixing pattern and ensure consistency with existing component patterns. The Express server handles all file operations while Next.js handles the frontend experience.