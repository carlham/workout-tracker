# Workout Tracker frontend

Next.js (App Router) + React + TypeScript + Tailwind CSS client for the Spring Boot API in the repository root.

## Running locally

Start the backend first (see the root README), then:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

The browser only talks to this app. Requests to `/api/*` are proxied to the backend by a Next.js rewrite
(`API_URL`, default `http://localhost:8080`; see `.env.example`). That keeps the `SameSite=Strict` refresh-token
cookie first-party and means the backend needs no CORS configuration.

The refresh cookie is marked `Secure`. Chrome and Firefox accept it on `http://localhost`; Safari does not, so
use another browser for local development or serve the app over HTTPS.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Vitest unit tests |

## Structure

```
src/
├── app/           routes: (auth) login/register, (app) everything behind the sign-in gate
├── features/      one folder per area: auth, exercises, templates, sessions, dashboard
│                  (queries, forms, schemas and components)
├── components/    ui/ primitives (button, field, dialog, toast…) and layout/
└── lib/api/       typed API client, endpoint functions, error types
```

## Design decisions

- **Access token in memory only.** It is never written to `localStorage`. On page load the app trades the HttpOnly
  refresh cookie for a new access token. A 401 triggers one refresh and a retry.
- **One refresh at a time.** Refresh tokens rotate and work once; reuse revokes every session. Concurrent callers share a
  single request, and the Web Locks API serialises refreshes across tabs.
- **TanStack Query** for server state, with mutations invalidating the affected query keys.
- **react-hook-form + zod** for forms, with schemas mirroring the backend's validation. Server validation errors are shown too.
- **Client-rendered behind the gate.** Signed-in pages need the user's token, so they render in the browser
  (`instant = false` opts them out of Next's instant-navigation validation).
- **Design tokens** live in `src/app/globals.css`; restyling the app mostly means editing those CSS variables.
