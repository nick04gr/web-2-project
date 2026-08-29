# Architecture Overview

This document explains how the system fits together and *why* it's built
this way. See `REQUIREMENTS.md` for what the assignment asks for,
`ROADMAP.md` for build order/status, and `CLAUDE.md` for the original stack
decisions. For the specific concurrency-safety mechanism used in bookings,
see also `ai-usage-log.md` Session 5.

## System shape

```
┌─────────────────┐        HTTP/JSON         ┌──────────────────┐        SQL        ┌────────────┐
│   React (SPA)    │ ───────────────────────> │  Express API      │ ────────────────> │ PostgreSQL │
│  (frontend/src)   │ <─────────────────────── │  (backend/src)    │ <───────────────── │            │
└─────────────────┘     JWT in Authorization  └──────────────────┘   node-postgres    └────────────┘
                          header on every
                          authenticated call
```

Frontend and backend are two separate processes with no shared code — the
frontend only ever talks to the backend through `fetch` calls to
`/api/...`, matching the assignment's "clear frontend/backend separation"
requirement. Each can be developed, run, and (in principle) deployed
independently.

## Backend: layered architecture

Every entity (`auth`/users, categories, venues, events, bookings) follows
the same four-layer pattern:

```
routes/*.js        Express routers. Map HTTP verb + path -> a controller
                    function, and attach middleware (requireAuth,
                    requireRole). No business logic lives here.

controllers/*.js    Read req.body/req.params/req.query, validate input,
                    call the model, shape the JSON response. Ownership
                    checks that depend on *data* (not just role) live
                    here, e.g. "is this my event?".

models/*.js         The only files that touch SQL. Plain async functions
                    (findAll, findById, create, update, delete) using the
                    `pg` package directly -- no ORM (see CLAUDE.md for why).

config/db.js        One shared `pg` connection pool used by every model.
```

A request for, say, `PUT /api/events/12` flows: `eventRoutes.js` matches
the route and runs `requireAuth`, then calls `eventController.update`,
which fetches the event via `eventModel.findById`, checks
`req.user.id === event.organizer_id` (or admin), validates the body, then
calls `eventModel.update`, which runs the actual `UPDATE` SQL.

## Auth & access control

- **JWT, not sessions.** `POST /api/auth/login` signs a token containing
  `{ id, role, email }`; the frontend stores it in `localStorage` and sends
  it as `Authorization: Bearer <token>` on every request that needs it.
  Stateless, no server-side session store.
- **`attachUserIfPresent`** runs globally on every request. If a valid
  token is present it sets `req.user`; if not, `req.user` stays
  `undefined` and the request continues anyway -- this is what lets one
  route (e.g. `GET /events`) serve guests and logged-in users identically.
- **`requireAuth`** rejects with 401 if `req.user` is missing. Used on
  routes where *any* logged-in role is enough (e.g. creating a booking).
- **`requireRole(...roles)`** rejects with 403 if `req.user.role` isn't in
  the allowed list. Used for pure role checks (e.g. only
  `administrator` can write categories).
- **Ownership checks** (e.g. "organizers can only edit their own events")
  can't be done by role alone -- they depend on which row is being
  touched -- so they live inside the controller, after fetching the row:
  ```js
  const isOwner = existing.organizer_id === req.user.id;
  const isAdmin = req.user.role === 'administrator';
  if (!isOwner && !isAdmin) return res.status(403).json({ ... });
  ```
  This same shape is reused for events (organizer_id) and bookings
  (user_id).

### Role permission matrix

| Action | Guest | Registered user | Organizer | Administrator |
|---|:---:|:---:|:---:|:---:|
| Browse/search events | ✅ | ✅ | ✅ | ✅ |
| Register / log in | ✅ | – | – | – |
| Book a seat | ❌ | ✅ | ✅ | ✅ |
| View/cancel own bookings | ❌ | ✅ | ✅ | ✅ |
| Create an event | ❌ | ❌ | ✅ | ✅ |
| Edit/delete **own** event | – | – | ✅ | ✅ |
| Edit/delete **any** event | ❌ | ❌ | ❌ | ✅ |
| View bookings on **own** event | – | – | ✅ | ✅ |
| Manage categories/venues | ❌ | ❌ | ❌ | ✅ |
| Manage users (roles, delete) | ❌ | ❌ | ❌ | ✅ |

`administrator` cannot be self-assigned at registration (`authController.js`
forces any register request down to `registered_user`/`organizer`) — the
only way to create one is another admin changing a user's role via
`PUT /api/users/:id/role`, or a direct DB update.

## Database schema

```
users ──┬──< events >──── categories
        │        │
        │        └──────── venues
        │
        └──< bookings >──── events
```

- `users.role` is an enum: `registered_user | organizer | administrator`
  (guest = no row, no token).
- `events.organizer_id` (FK -> users) is `NOT NULL` — every event has an
  owner. `category_id`/`venue_id` are nullable FKs (`ON DELETE SET NULL`,
  so deleting a category/venue doesn't destroy events, just detaches them).
- `events.status` enum: `active | cancelled | completed`. Public browsing
  defaults to `active`-only; organizer/admin dashboards can request
  `status=all`.
- `bookings.status` enum: `active | cancelled`. Cancelling never deletes a
  booking row — it's a status flip, preserving history.
- `events.seats_booked` is a running counter (not derived by summing
  `bookings` each time) — this is deliberate, see below.

Full DDL: `backend/src/db/schema.sql`.

## Booking concurrency safety (the trickiest part)

The core risk: two people booking the last seat at the same instant must
never both succeed. The naive approach — `SELECT` current bookings, check
if there's room, then `INSERT` — is **not** safe, because a `SELECT`
doesn't lock anything; two simultaneous requests can both read "1 seat
free" before either has written anything back.

The actual mechanism, in `backend/src/models/bookingModel.js`:

```sql
UPDATE events
SET seats_booked = seats_booked + $1
WHERE id = $2 AND status = 'active' AND seats_booked + $1 <= max_seats
RETURNING id;
```

This `UPDATE` **is** the atomic check: Postgres locks the row for the
statement's duration, so a second concurrent request waits for the first
to commit, then re-evaluates the `WHERE` clause against the
already-updated value. If it affects zero rows, the event was
full/inactive — the transaction rolls back before any `bookings` row is
written. This `UPDATE` and the subsequent `INSERT INTO bookings` are
wrapped in one DB transaction (`BEGIN`/`COMMIT`/`ROLLBACK`), so the counter
and the booking record can never drift apart. Cancelling a booking is the
mirror image: decrement `seats_booked` and flip the booking's status,
together, in one transaction.

This was verified under real concurrent load, not just reasoned about: 10
(and separately, 15) simultaneous booking requests against a 1-seat event
consistently produced exactly one success and the rest correctly rejected,
confirmed independently at the database level. Full details, including an
earlier flawed design that was caught before being built:
`ai-usage-log.md`, Session 5.

## Frontend architecture

```
src/
  api/            One file per entity (auth, events, bookings, categories,
                   venues, users). Each wraps a shared fetch helper
                   (api/client.js) that attaches the JWT and turns
                   non-2xx responses into a plain Error using the
                   backend's own message.
  context/         AuthContext -- holds { token, user }, persists to
                   localStorage, exposes login/register/logout.
  components/      Reusable pieces: Navbar, EventCard, EventFilters,
                   EventForm (shared by organizer + admin dashboards),
                   ProtectedRoute, and admin/* (per-entity panels).
  pages/           One component per route.
```

- **`ProtectedRoute`** is a single reusable gate (parameterized by an
  optional `roles` array) rather than three separate guards — it redirects
  to `/login` if `user` is null, or to `/` if the logged-in user's role
  isn't in the allowed list. Mirrors the backend's `requireAuth`/
  `requireRole` reuse pattern.
- **No Redux/state library.** Auth is the only cross-page state, and it's
  small (`token`, `user`, three actions) — React Context is the
  appropriately-sized tool, not an under- or over-engineered choice.
- **The frontend never re-implements backend validation as the source of
  truth.** E.g. after a booking attempt, the UI re-fetches the event from
  the server rather than optimistically assuming the new seat count —
  the backend's atomic `UPDATE` is the only thing that actually knows.

## Routes reference

See `backend/README.md` for the full endpoint list with access levels, and
`frontend/README.md` for the page/route list.
