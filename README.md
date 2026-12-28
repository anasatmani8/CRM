# CRM

A small customer relationship management app. Employees sign in and manage the
customers of their own organization.

| Part | Technology |
|---|---|
| Frontend | React, React Router, TypeScript, Vite, Tailwind CSS, Radix UI, Motion |
| Backend | NestJS, TypeScript, Zod |
| Database | PostgreSQL 17, TypeORM |

## Features

- Sign-in with a session cookie
- Customers as a list with search, filters and sorting, or as a pipeline board
  with drag and drop
- A slide-over with contact details, activity timeline and notes, with an address
  of its own (`/customers/:id`)
- Command palette (Ctrl+K or ⌘K), light and dark mode
- Several organizations in one database, each seeing only its own data
- Roles: only admins can delete customers
- Interaction history per customer (calls, meetings, emails, notes) and a log of
  every stage change
- Error pages for 401, 403, 404 and 500

## Getting started

You need [Node.js](https://nodejs.org) 22.22+ or 24.11+, and
[Docker](https://www.docker.com/products/docker-desktop/), which must be running.

**1. Backend**

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set `DB_PASSWORD` and `SEED_USER_PASSWORD` (at least 12
characters) to values of your choice. The `OBSERVE_*` keys are optional. Then:

```bash
npm run db:up       # start PostgreSQL
npm run db:seed     # create the tables and demo data
npm run start:dev   # http://localhost:3000
```

**2. Frontend**, in a second terminal

```bash
cd frontend
npm install
npm run dev         # http://localhost:5173
```

**3. Sign in** at http://localhost:5173 with the password you set as
`SEED_USER_PASSWORD`:

| Email | Organization | Role |
|---|---|---|
| `admin@demo.example` | Demo Company | Admin |
| `employee@demo.example` | Demo Company | Employee |
| `admin@second.example` | Second Company | Admin |

Both organizations have their own customer called Max Mustermann. These are two
separate records with different IDs, to show that the data is kept apart.

## API

All routes start with `/api`. Except for `health` and `sign-in`, they need a
signed-in user.

| Method | Route | Purpose | Role |
|---|---|---|---|
| GET | `/health` | Check that the API is running | Public |
| POST | `/auth/sign-in` | Sign in with `email` and `password` | Public |
| POST | `/auth/sign-out` | End the session | Any |
| GET | `/auth/me` | The signed-in user | Any |
| GET | `/customers` | List customers | Any |
| GET | `/customers/:id` | Get one customer | Any |
| GET | `/customers/:id/stage-changes` | Stage changes, newest first | Any |
| POST | `/customers` | Create a customer | Any |
| PATCH | `/customers/:id` | Change some fields | Any |
| DELETE | `/customers/:id` | Delete a customer without interactions | Admin |
| GET | `/customers/:id/interactions` | Interaction history, newest first | Any |
| POST | `/customers/:id/interactions` | Log an interaction | Any |

A customer has a `stage`: `lead` (the default), `contacted`, `proposal`, `won` or
`lost`. Each change is logged automatically.

An interaction needs a `type` (`call`, `meeting`, `email` or `note`) and a
`description`. `occurredAt` is optional and defaults to now. It needs a time
zone, e.g. `2026-12-22T10:30:00+01:00`, and must not be in the future.
Interactions cannot be changed or deleted.

Errors: `400` invalid input, `401` not signed in, `403` not allowed,
`404` not found (also for customers of another organization), `409` email
already in use, or the customer to delete has interactions. They are JSON, or a
readable page when the address is opened in a browser.

## Project structure

```
backend/src/
  auth/            sign-in, sign-out, session check
  users/           user accounts and roles
  organizations/   the tenants
  customers/       routes, business logic, validation, permissions
  interactions/    the interaction history of customers
  database/        connection settings, migrations, demo data
backend/test/      HTTP tests against a real database
database/          Docker Compose file for PostgreSQL
frontend/src/
  api/             all requests to the backend
  state/           shared customer data and the dialogs
  pages/           login and customers
  components/
    shell/         sidebar, header, command palette
    customers/     list, board, slide-over, form
    activity/      timeline and its form
    ui/            buttons, dialogs, avatars and other building blocks
  lib/             formatting, stages, theme
```

## Development

| Command (in `backend`) | Purpose |
|---|---|
| `npm test` | Unit tests |
| `npm run test:e2e` | HTTP tests, using a separate `<DB_NAME>_test` database |
| `npm run lint` / `npm run build` | Lint / compile |
| `npm run db:down` | Stop PostgreSQL, data is kept |
| `npm run migration:generate -- src/database/migrations/Name` | Create a migration after changing an entity |
| `npm run migration:revert` | Undo the latest migration |

In `frontend`: `npm run lint` and `npm run build`. With `npm run dev`, the error
pages can be viewed at `/errors/401`, `/errors/403`, `/errors/404` and
`/errors/500`. The Vite DevTools are hidden until you press Shift+Alt+D.

Add new migrations to the list in `backend/src/database/database.options.ts`.
They are applied when the backend starts.

## Known limitations

- Sessions are kept in memory, so restarting the backend signs everyone out.
- Sign-in attempts are not rate limited yet.
- The API address, allowed origin and port are fixed to `localhost`.
- There is no user management or sign-up; accounts come from the seed script.
