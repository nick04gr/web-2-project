# Event Booking App — Backend

Node.js + Express + PostgreSQL API. See `../docs/ARCHITECTURE.md` for how
the layers fit together, and `../docs/REQUIREMENTS.md` for the spec.

## Setup

1. Install dependencies:
   ```
   npm install
   ```
2. Get a PostgreSQL database running — either:
   - **Native install**: create a database yourself (`CREATE DATABASE event_booking;`
     via `psql` or a GUI), or
   - **Docker** (no local Postgres install needed):
     ```
     docker run -d --name web2-postgres -e POSTGRES_PASSWORD=devpassword -e POSTGRES_DB=event_booking -p 5432:5432 postgres:16-alpine
     ```
3. Copy `.env.example` to `.env` and fill in your PostgreSQL credentials and
   a JWT secret (if you used the Docker command above, `PGPASSWORD` is
   `devpassword` and the other defaults already match):
   ```
   cp .env.example .env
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

## API reference

All routes are under `/api`. "Auth" column: **public** = no token needed;
**any** = any logged-in role; a specific role name = only that role (plus
admin, where noted); **owner** = the resource's own organizer/user, or admin.

### Auth (`/api/auth`)

| Method & path | Auth | Description |
|---|---|---|
| `POST /register` | public | Create an account (`registered_user` or `organizer` only — `administrator` cannot self-register) |
| `POST /login` | public | Returns `{ user, token }` |
| `GET /me` | any | Current user's own profile |

### Categories (`/api/categories`) & Venues (`/api/venues`)

Identical shape for both:

| Method & path | Auth | Description |
|---|---|---|
| `GET /` | public | List all |
| `GET /:id` | public | Get one |
| `POST /` | administrator | Create |
| `PUT /:id` | administrator | Update (partial) |
| `DELETE /:id` | administrator | Delete |

### Events (`/api/events`)

| Method & path | Auth | Description |
|---|---|---|
| `GET /` | public | List/search. Query params: `keyword`, `categoryId`, `venueId`, `dateFrom`, `dateTo`, `availableOnly=true`, `organizerId`, `status` (defaults to `active`-only; `all` returns every status) |
| `GET /:id` | public | Get one (includes `seats_remaining`, category/venue names, organizer name/email) |
| `POST /` | organizer, administrator | Create (creator becomes `organizer_id`) |
| `PUT /:id` | owner | Update (partial) — also validates `maxSeats` isn't lowered below seats already booked |
| `DELETE /:id` | owner | Delete |

### Bookings (`/api/bookings`)

| Method & path | Auth | Description |
|---|---|---|
| `POST /` | any | Book seats on an event (`{ eventId, seatsBooked }`) — race-condition-safe capacity check, see `../docs/ARCHITECTURE.md` |
| `GET /me` | any | Caller's own booking history |
| `GET /event/:eventId` | event's organizer, or admin | Bookings for one event |
| `GET /` | administrator | Every booking in the system |
| `DELETE /:id` | owner (of the booking), or admin | Cancel a booking (returns the seat) |

### Users (`/api/users`) — admin-only

| Method & path | Description |
|---|---|
| `GET /` | List every user |
| `PUT /:id/role` | Change a user's role (the intended way to create an administrator account) |
| `DELETE /:id` | Delete a user (blocked for your own account) |

## Roles

`registered_user`, `organizer`, `administrator`. Guests (no token) can only
access public read-only routes. Full permission matrix:
`../docs/ARCHITECTURE.md`.
