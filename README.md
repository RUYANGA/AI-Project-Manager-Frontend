# AI Project Manager — Frontend

The web app for [AI Project Manager Assistant](https://github.com/RUYANGA/AI-Project-Manager-Assistant): a workspace for tracking projects, with an AI assistant that answers questions and creates or updates projects in the user's own language.

Built with Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS v4 and shadcn/ui.

## Features

- **Dashboard**: key figures, projects by status and priority, overdue work and deadlines in the next 14 days.
- **Projects**: search, status filter, pagination, create and edit forms with validation, a detail page with quick status changes. Only administrators can delete.
- **AI assistant**: chat with Markdown answers, a view of the tools the assistant used, and a countdown when the rate limit is reached. It replies in the language of the question (English, Kinyarwanda, French, Swahili and more). It works without signing in.
- **Accounts**: registration, email verification by code, sign-in, forgotten password, password reset, profile and password settings.
- **Administration**: user management (create, edit, deactivate, unlock, sign out everywhere, delete).
- Light and dark themes, responsive down to mobile, keyboard accessible.

## Requirements

- Node.js 20.9 or later
- The backend API running (default `http://localhost:8000`)

## Getting started

```bash
npm ci
cp .env.example .env.local   # set BACKEND_URL if the API is not on localhost:8000
npm run dev
```

Open http://localhost:3000.

| Variable      | Required | Description                                                                  |
| ------------- | -------- | ---------------------------------------------------------------------------- |
| `BACKEND_URL` | yes      | Base URL of the FastAPI backend, without `/api/v1`. Read on the server only. |

## Scripts

| Command             | What it does                       |
| ------------------- | ---------------------------------- |
| `npm run dev`       | Development server with Turbopack  |
| `npm run build`     | Production build                   |
| `npm start`         | Serve the production build         |
| `npm run lint`      | ESLint                             |
| `npm run typecheck` | Generate route types and run `tsc` |
| `npm run check`     | Lint and type check                |

## How it talks to the backend

The browser never calls the API directly and never sees a token.

```
Browser ──► /api/backend/* (Next.js route handler) ──► BACKEND_URL/api/v1/*
```

- **Tokens live in httpOnly cookies.** On sign-in the route handler stores the access and refresh tokens as `HttpOnly`, `SameSite=Lax` cookies (`Secure` in production) and returns only `{ "ok": true }`.
- **Silent refresh.** If the access token is missing or rejected, the handler refreshes it once and retries. If refresh fails, the cookies are cleared and the user is sent to sign in.
- **CSRF protection.** Requests that change data are rejected when their `Origin` is another site. The refresh endpoint is not reachable from the browser.
- **Route protection.** `src/proxy.ts` sends signed-out visitors from private pages to `/login?next=…`, and signed-in users away from the sign-in and registration pages. The backend still checks every request.
- **Errors.** Backend error envelopes are turned into `ApiError`, and field errors are shown on the matching form fields.

## Project structure

```
src/
├── app/
│   ├── (auth)/            sign-in, registration, verification, password reset
│   ├── (app)/             dashboard, projects, assistant, settings, admin
│   ├── api/backend/       proxy to the backend
│   └── page.tsx           landing page
├── components/
│   ├── ui/                shadcn/ui primitives
│   ├── shared/            logo, badges, dialogs, password input …
│   └── <feature>/         auth, dashboard, projects, assistant, settings, admin, layout
├── hooks/                 TanStack Query hooks and small utilities
├── lib/
│   ├── api/               client, error type, API types
│   └── server/            server-only session helpers
└── proxy.ts               route protection
```

## Docker

The image uses Next.js standalone output and runs as a non-root user.

```bash
docker build -t ai-project-manager-frontend .
docker run -p 3000:3000 -e BACKEND_URL=http://api:8000 ai-project-manager-frontend
```

`BACKEND_URL` must be reachable from inside the container. Serve the app over HTTPS in production so the session cookies are sent with the `Secure` flag.
