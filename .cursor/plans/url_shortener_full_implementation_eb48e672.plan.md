---
name: URL Shortener Full Implementation
overview: Implement a complete URL shortener service with Express.js backend, PostgreSQL database, and React frontend following hexagonal architecture principles. Replace in-memory storage with a persistent backend API.
todos:
  - id: setup-database
    content: Create Prisma schema with append-only structure (shortCode as PK, UrlClickEvent table) and add PostgreSQL service to docker-compose.yml
    status: completed
  - id: create-backend-structure
    content: Set up backend application structure with domain/application/infrastructure layers
    status: completed
  - id: implement-domain-layer
    content: Create domain entities, interfaces, and repository abstractions (including click event repository)
    status: completed
    dependencies:
      - create-backend-structure
  - id: implement-hash-generator
    content: Implement SHA-256 hash-based code generator with collision handling (suffix approach)
    status: completed
    dependencies:
      - implement-domain-layer
  - id: implement-application-layer
    content: Implement use cases for shorten (hash-based), redirect, stats (aggregate events), and list operations
    status: completed
    dependencies:
      - implement-domain-layer
      - implement-hash-generator
  - id: implement-infrastructure-layer
    content: Create Prisma repositories (URL and click events), Express routes, and HTTP handlers
    status: completed
    dependencies:
      - implement-application-layer
  - id: refactor-engine-library
    content: Remove business logic from engine library, keep only shared types
    status: completed
  - id: update-frontend-api-integration
    content: Create API client and update existing routes to use backend API
    status: completed
    dependencies:
      - implement-infrastructure-layer
  - id: create-urls-route
    content: Create /urls route with pagination and optimistic click count updates
    status: completed
    dependencies:
      - update-frontend-api-integration
  - id: update-frontend-styling
    content: Update UI to standard/professional styling with copy-to-clipboard functionality
    status: completed
    dependencies:
      - update-frontend-api-integration
  - id: configure-docker
    content: Update docker-compose.yml with all services and proper dependencies
    status: completed
    dependencies:
      - setup-database
      - implement-infrastructure-layer
---

# URL Shortener Full Implementation

## Overview

Transform the current in-memory URL shortener into a full-stack application with:

- **Backend API** (`applications/backend`): Express.js service with hexagonal architecture
- **Database**: PostgreSQL with Prisma ORM
- **Frontend** (`applications/web`): Updated to consume backend API
- **Shared Library** (`libs/engine`): Refactored to contain only shared types

## Architecture

The backend will follow hexagonal architecture with three layers:

- **Domain**: Type definitions and business logic interfaces
- **Application**: Use cases orchestrating business logic
- **Infrastructure**: HTTP handlers, database connections, external services
```
applications/backend/
  src/
    url/
      domain/          # Types, interfaces, business rules
      application/     # Use cases (shorten, redirect, getStats, listUrls)
      infrastructure/  # Express routes, Prisma repository, HTTP handlers
```


## Implementation Steps

### 1. Database Setup

**File: `applications/backend/prisma/schema.prisma`**

- Create Prisma schema with append-only structure:
  - **`Url` model**:
    - `shortCode` (String, @id) - Primary key, no separate id field
    - `originalUrl` (String, unique)
    - `createdAt` (DateTime, @default(now))
    - No `updatedAt` field (append-only structure)
    - No `clickCount` field (tracked in separate events table)
  - **`UrlClickEvent` model** (append-only analytics):
    - `id` (String, @id, @default(uuid))
    - `shortCode` (String) - Foreign key to Url
    - `clickedAt` (DateTime, @default(now))
    - Index on `shortCode` for efficient aggregation queries

**File: `docker-compose.yml`**

- Add PostgreSQL service with:
  - Database name, user, password
  - Port mapping (5432:5432)
  - Volume for data persistence
- Add backend service configuration
- Update web service to depend on backend

### 2. Backend Service Structure

**File: `applications/backend/package.json`**

- Add dependencies: express, @prisma/client, prisma, cors, dotenv
- Add dev dependencies: @types/express, @types/node, typescript, tsx
- Configure scripts: dev, build, start, prisma:generate, prisma:migrate

**Domain Layer** (`applications/backend/src/url/domain/`)

- `url.entity.ts`: Core Url entity type
- `url.repository.ts`: Repository interface (abstract)
- `code-generator.interface.ts`: Code generation interface

**Application Layer** (`applications/backend/src/url/application/`)

- `shorten-url.use-case.ts`: Generate short code (hash-based) and save URL
- `get-url-by-code.use-case.ts`: Retrieve original URL by code
- `record-click-event.use-case.ts`: Create click event record (append-only)
- `get-url-stats.use-case.ts`: Get statistics by aggregating click events
- `list-urls.use-case.ts`: Paginated list of URLs with aggregated click counts

**Infrastructure Layer** (`applications/backend/src/url/infrastructure/`)

- `prisma-url.repository.ts`: Prisma implementation of repository
- `prisma-click-event.repository.ts`: Prisma implementation for click events
- `hash-code-generator.service.ts`: SHA-256 hash-based code generation (8 chars, collision handling)
- `url.controller.ts`: Express route handlers
- `url.routes.ts`: Express route definitions

**Main Application** (`applications/backend/src/`)

- `server.ts`: Express app setup, middleware, route registration
- `prisma.ts`: Prisma client singleton

### 3. API Endpoints Implementation

**POST /shorten**

- Validate URL input
- Generate short code using SHA-256 hash of URL (truncated to 8 characters)
- Handle collisions: if code exists, append incremental suffix (e.g., "abc12345" → "abc12345-1")
- Save to database via repository (append-only, no updates)
- Return shortened URL

**GET /:code**

- Find URL by code
- Create click event record in UrlClickEvent table (append-only)
- Return 302 redirect to original URL
- Return 404 if not found

**GET /url**

- Query parameters: `page`, `limit` (default: page=1, limit=10)
- Return paginated list of URLs with aggregated click counts from events table
- Response: `{ urls: UrlInformation[], total: number, page: number, limit: number }`
- Click counts calculated by counting events per shortCode

**GET /stats/:code**

- Find URL by code
- Aggregate click count from UrlClickEvent table (COUNT WHERE shortCode = code)
- Return statistics: `{ url: string, shortenedURL: string, stats: { clickCount: number } }`
- Return 404 if not found

### 4. Engine Library Refactoring

**File: `libs/engine/src/index.ts`**

- Export only shared types (UrlInformation type)
- Remove exports of `shortenedUrls` Map and `generateShortCode` function

**File: `libs/engine/src/url-information.ts`** (new)

- Define `UrlInformation` type matching design.md specification

**Files to remove/update:**

- `libs/engine/src/shortened-url.ts`: Remove (logic moves to backend)
- `libs/engine/src/base-url.ts`: Keep or move to frontend config

### 5. Frontend Updates

**File: `applications/web/app/routes/_index.tsx`**

- Update action to call `POST /shorten` API endpoint
- Add copy-to-clipboard functionality for shortened URL
- Update styling to standard/professional design
- Handle API errors gracefully

**File: `applications/web/app/routes/s.$code.tsx`**

- Update loader to call `GET /:code` API endpoint
- Backend automatically records click event on redirect (no separate API call needed)

**File: `applications/web/app/routes/urls.tsx`** (new)

- Create new route for `/urls`
- Display paginated list of shortened URLs
- Show: original URL, shortened URL, click count
- Make shortened URLs clickable (open in new tab)
- Optimistically update click count (+1) when clicking shortened URL
- Implement pagination controls

**File: `applications/web/app/lib/api.ts`** (new)

- Create API client utility functions:
  - `shortenUrl(url: string)`
  - `getUrlByCode(code: string)` - Returns redirect, click event recorded automatically
  - `getUrlStats(code: string)`
  - `listUrls(page: number, limit: number)`

**File: `applications/web/package.json`**

- Add API base URL configuration (environment variable)

### 6. Configuration & Environment

**File: `applications/backend/.env.example`**

- DATABASE_URL
- PORT
- CORS_ORIGIN

**File: `applications/web/.env.example`**

- VITE_API_URL (or PUBLIC_API_URL for React Router)

**File: `applications/backend/src/config.ts`**

- Environment variable validation and configuration

### 7. Docker Configuration

**File: `docker-compose.yml`**

- Add `postgres` service
- Add `backend` service (depends on postgres)
- Update `web` service to depend on backend
- Configure environment variables
- Set up proper networking

**File: `Dockerfile`** (if needed)

- Update or create multi-stage build for backend

### 8. Build Configuration

**File: `turbo.json`**

- Ensure backend is included in build pipeline
- Configure dependencies between packages

**File: `applications/backend/tsconfig.json`**

- TypeScript configuration for backend

## Data Flow

1. **Shorten URL**: Frontend → POST /shorten → Hash URL (SHA-256) → Truncate to 8 chars → Check collision → Save to Database
2. **Redirect**: Frontend → GET /:code → Find URL → Create click event → 302 Redirect
3. **List URLs**: Frontend → GET /url → Query URLs → Aggregate click counts from events → Paginated Response
4. **Get Stats**: Frontend → GET /stats/:code → Find URL → Count events → Stats Response

## Key Implementation Details

- **Code Generation**: SHA-256 hash-based approach
  - Hash the input URL using Node.js `crypto.createHash('sha256')`
  - Convert hash to hexadecimal string
  - Truncate to first 8 characters (provides ~4.3 billion unique combinations)
  - Use Base62 encoding for URL-safe characters (optional enhancement)
- **Collision Handling**: 
  - Check database if code exists
  - If collision detected, append incremental suffix: `-1`, `-2`, etc.
  - Deterministic: same URL always produces same base code (before suffix)
- **Append-Only Architecture**:
  - `shortCode` is primary key (no separate id field)
  - No `updatedAt` field - all records are immutable
  - Click tracking via separate `UrlClickEvent` table
  - Click counts calculated by aggregating events (COUNT query)
- **URL Validation**: Validate URL format before processing
- **Error Handling**: Proper HTTP status codes and error messages
- **CORS**: Configure CORS for frontend-backend communication
- **Type Safety**: Full TypeScript coverage across all layers