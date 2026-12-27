# CRM

A small customer relationship management app. Employees sign in and manage the
customers of their own organization.

| Part | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | NestJS, TypeScript, Zod |
| Database | PostgreSQL 17, TypeORM |

## Features

- Sign-in with a session cookie
- Create, view, edit and delete customers
- Several organizations in one database, each seeing only its own data
- Roles: only admins can delete customers

Planned next: an interaction history (calls, meetings, emails, notes) on a
customer profile page.

## Getting started

You need [Node.js](https://nodejs.org) 22.13+ or 24.11+, and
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
| POST | `/customers` | Create a customer | Any |
| PATCH | `/customers/:id` | Change some fields | Any |
| DELETE | `/customers/:id` | Delete a customer | Admin |

Errors: `400` invalid input, `401` not signed in, `403` not allowed,
`404` not found (also for customers of another organization), `409` email
already in use.

## Project structure

```
backend/src/
  auth/            sign-in, sign-out, session check
  users/           user accounts and roles
  organizations/   the tenants
  customers/       routes, business logic, validation, permissions
  database/        connection settings, migrations, demo data
backend/test/      HTTP tests against a real database
database/          Docker Compose file for PostgreSQL
frontend/src/
  api/             all requests to the backend
  pages/           login and customer pages
  components/      customer form and table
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

In `frontend`: `npm run lint` and `npm run build`.

Add new migrations to the list in `backend/src/database/database.options.ts`.
They are applied when the backend starts.

## Known limitations

- Sessions are kept in memory, so restarting the backend signs everyone out.
- Sign-in attempts are not rate limited yet.
- The API address, allowed origin and port are fixed to `localhost`.
- There is no user management or sign-up; accounts come from the seed script.
