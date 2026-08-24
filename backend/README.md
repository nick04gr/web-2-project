# Event Booking App — Backend

Node.js + Express + PostgreSQL API.

## Setup

1. Install dependencies:
   ```
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your PostgreSQL credentials and a JWT secret:
   ```
   cp .env.example .env
   ```
3. Create the database in PostgreSQL (e.g. via `psql` or a GUI):
   ```sql
   CREATE DATABASE event_booking;
   ```
4. Initialize the schema:
   ```
   npm run db:init
   ```
5. Run the server:
   ```
   npm run dev
   ```
   API available at `http://localhost:4000/api`.

## Structure

```
src/
  config/db.js        PostgreSQL connection pool
  db/schema.sql        Full DB schema (tables, enums, indexes, seed categories)
  db/init.js            Script to apply schema.sql
  models/               Plain SQL query functions per entity
  controllers/          Request handlers (business logic)
  routes/                Express routers
  middleware/auth.js    JWT verification + role-based access control
  utils/jwt.js           Sign/verify helpers
  app.js                 Express app + middleware wiring
  server.js              Entry point
```

## Auth flow

- `POST /api/auth/register` — creates a user (`registered_user` or `organizer` role; `administrator` accounts must be created directly in the DB).
- `POST /api/auth/login` — returns a JWT.
- `GET /api/auth/me` — returns the current user (requires `Authorization: Bearer <token>`).

Roles: `registered_user`, `organizer`, `administrator`. Guests (no token) can only access public read-only routes.
