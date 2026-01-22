# Url shortener design

This document describe the design of a url shortener application

Create a URL shortening service that allows users to:
● Shorten a long URL and obtain a unique short code
● Redirect from the short code to the original URL
● View basic statistics for each URL (click count)

## Tech stack
- **docker**
- **docker-compose**

For the backend service we will use
- **Express js**
- **PostgresSQL**
- **PrismaORM**

For the frontend application
- **React Router v7.12.0**
- **React 19.2.3**
- **Tailwind CSS v4**
- **TypeScript**
- **Vite**

## Basic design
```typescript
type UrlInformation = {
  url: string;
	shortenedURL: string;
	stats: {
		clickCount: number;
	};
}
```

For a database representation we will use to this initial design
 ![Initial database diagram](./initial_db_design.drawio.png)

### Architecture
We use a hexagonal architecture application this means that at least we have three layers that compose every use case
- domain: where type definition and data layer abstract definition lives
- application: use cases where business logic is orchestrated
- infrastructure: connection to the real world resides, in this application's case the HTTP

The communication rule is out->in this means that domain not depend on any exterior layer but infrastructure can depend on any internal layer such as application and domain

For folder we will use a domain-based design:
[url]
	- domain
	- application
	- infrastructure


## Backend (REST API)

- POST /shorten -> Receives long URL, returns short code
- POST /stats/:code -> 
- GET /:code -> Redirects to the original URL (HTTP 302)
- GET /url -> Returns urls information
- GET /stats/:code -> Returns URL statistics

## Frontend (React Router application)
- **`/`** (`routes/_index.tsx`): Main form to submit URLs
  - Form action generates short code and stores URL
  - Displays shortened URL after submission with a copy to cliboard option
- **`/s/:code`** (`routes/s.$code.tsx`): Redirect route
  - Loader fetches original URL from storage
  - Redirects to original URL or returns 404
  - call service to update click count
- **`/urls`**: Displays shortened urls paginated
    - Display shortened original url, shortened url, click count
    - When shortened url redirect to page in another tab
    - Optimistically update click count with a +1
