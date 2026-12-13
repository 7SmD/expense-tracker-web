# Expense Tracker Web

A full-stack expense tracker with JWT auth, per-user data, pagination and
filters.

**Live demo:** [Open the app](https://expense-tracker-web-chi-blond.vercel.app/)

**API health:** [Check API status](https://expense-tracker-api-3o9t.onrender.com/health)

> **First load is slow:** Hosted on free tiers: the API and the database sleep
> when idle, so the first request after a quiet period can take up to a minute.

## Screenshots

![Login page](docs/login.jpg)

![Expenses list with filters](docs/expenses-list.jpg)

![Expenses list with filters and pagination](docs/expenses-pagination.jpg)

![Expense edit form with a validation error](docs/expense-validation.jpg)

**Stack:** Next.js, Express, TypeScript, Postgres (Neon), Prisma, Zod, Vitest, Docker.

## Key decisions

- An httpOnly cookie is set by a Next.js server proxy, so browser JavaScript never sees the JWT.
- Expense ownership is enforced in database queries (`{ id, userId }`);
  requests for another user's data return 404, not 403.
- Login uses one generic error and a dummy password comparison for unknown
  emails, reducing email-enumeration clues from error messages and response
  timing.
- Rate limiting uses an atomic Redis counter with an in-memory fallback, so a Redis outage does not block login.
- Money is stored as integer paise to avoid floating-point rounding errors.
- Pagination uses a unique tie-breaker in the sort, keeping results stable.

**Try the demo:** Register your own account; it takes five seconds. Demo
credentials aren't published.

## Requirements

Start the API separately at `http://localhost:3000`. Configure the API with
`FRONTEND_ORIGIN=http://localhost:3001` so it allows requests from the frontend
development server.

## Environment

Copy `.env.example` to `.env.local` and set:

```env
API_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3000
```

`API_URL` is used by server-side code and route handlers.
`NEXT_PUBLIC_API_URL` is used by browser-side code and must be reachable from
the browser. `FRONTEND_ORIGIN` belongs in the API's environment, not this
frontend's `.env.local`.

## Getting started

Start the API on port 3000 with `FRONTEND_ORIGIN` set as above. Then, in this
repository, run:

```bash
cp .env.example .env.local
npm install
npm run dev
```

The frontend is available at `http://localhost:3001`.

## Pages and categories

- Register at `/register` and log in at `/login`.
- View expenses at `/expenses`, create one at `/expenses/new`, and edit one at
  `/expenses/:id/edit`.
- At least one category must exist before you can create an expense. The web
  app has no category-management page; create a category through the
  authenticated API `POST /categories` endpoint.
