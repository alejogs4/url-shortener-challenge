# Initial Architecture

## Project Structure

Monorepo using **pnpm workspaces** and **Turbo** for build orchestration.

### Applications
- **`applications/web`**: React frontend application

### Libraries
- **`libs/engine`**: Shared TypeScript library for URL shortening logic

## Frontend (`applications/web`)

### Technology Stack
- **React Router v7.12.0** (SSR enabled)
- **React 19.2.3**
- **Tailwind CSS v4**
- **TypeScript**
- **Vite**

### Routes
- **`/`** (`routes/_index.tsx`): Main form to submit URLs
  - Form action generates short code and stores URL
  - Displays shortened URL after submission
- **`/s/:code`** (`routes/s.$code.tsx`): Redirect route
  - Loader fetches original URL from storage
  - Redirects to original URL or returns 404

### Current Implementation
- Directly imports from `@url-shortener/engine` library
- Uses in-memory storage (no backend API calls)
- Server-side rendering enabled

## Engine Library (`libs/engine`)

### Exports
- **`baseUrl`**: Environment variable `PUBLIC_URL`
- **`shortenedUrls`**: In-memory `Map<string, string>` storing code → URL mappings
- **`generateShortCode()`**: Generates 2-character codes using "abc" characters

### Current Limitations
- In-memory storage (data lost on restart)
- Simple code generation (2 chars, limited character set)
- No persistence layer
- No backend service (shared library only)

## Build & Development

- **Root scripts**: `dev`, `build`, `typecheck` (Turbo orchestrated)
- **Web scripts**: `dev`, `build`, `start`, `typecheck`
- **Engine scripts**: `build`, `dev` (watch), `typecheck`

## Missing Components

- Backend API service
- Database/persistence layer
- API client in frontend
- Environment configuration management
- Error handling for network requests
- URL validation
- Analytics/tracking
