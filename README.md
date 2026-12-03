# Expense Tracker Web

The Next.js frontend for the expense tracker.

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
