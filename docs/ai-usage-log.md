# AI Usage Log — ECE_INF820 Project (Option 2)

**Tool used:** Claude (Anthropic), claude.ai chat interface with code execution.
**Mode:** AI-assisted development, fully disclosed per assignment instructions.

This log records prompts, AI responses (summarized), and which parts were
AI-generated vs. student-driven, **for the actual development/coding sessions
only** (not general planning conversations about the assignment). Update it
after each work session.

---

## Session 1 — Initial project scaffold (backend, docs, frontend, CLAUDE.md)

**Prompt:** The student asked Claude to build the starting documents currently
in the project — the backend scaffold, the docs folder, the frontend folder,
and the `CLAUDE.md` project-context file.

**AI response summary / generated artifacts:**

- Generated `CLAUDE.md` — project context file summarizing the assignment,
  stack decisions, rationale, and folder conventions for future sessions.
- Scaffolded backend folder structure (`config`, `db`, `models`, `controllers`,
  `routes`, `middleware`, `utils`).
- Generated `schema.sql`: full PostgreSQL schema — `users`, `categories`,
  `venues`, `events`, `bookings` tables, enums for role/status fields, indexes,
  and seed categories.
- Generated `db/init.js` (schema loader script).
- Generated `config/db.js` (pg connection pool).
- Generated `models/userModel.js` (SQL query functions for users).
- Generated `utils/jwt.js` (JWT sign/verify helpers).
- Generated `middleware/auth.js` (token verification + `requireAuth` /
  `requireRole` role-based access control).
- Generated `controllers/authController.js` and `routes/authRoutes.js`
  (register / login / me endpoints), using bcrypt for password hashing.
- Generated `app.js` / `server.js` (Express app wiring, CORS, JSON parsing,
  404/error handlers).
- Generated `package.json`, `.env.example`, `.gitignore`, backend `README.md`.
- Created `docs/ai-usage-log.md` (this file) to satisfy Option 2 disclosure
  requirements.
- Created the `frontend/` folder as a placeholder — no React scaffold yet.

**Design decisions made and rationale (for oral defense):**

- Used raw parameterized SQL via the `pg` package rather than an ORM, since no
  Node ORM was taught in the course (Doctrine ORM was PHP-specific); this
  mirrors the "native SQL connection" approach shown in Lecture 3/4a for PHP.
- JWT stored client-side (not sessions) since Express is stateless-friendly and
  this was the natural fit with Node/Express from Lecture 6/7.
- `attachUserIfPresent` middleware runs globally so public routes (e.g. viewing
  events) work for guests, while `requireAuth`/`requireRole` guard specific
  routes — this maps directly to the guest / registered_user / organizer /
  administrator role structure in the assignment brief.
- `administrator` role is intentionally excluded from self-registration; must
  be set directly in the DB, to prevent privilege escalation via the public
  register endpoint.

**Student-driven (to fill in as you go):** Running `npm install`, setting up
the actual PostgreSQL database and `.env` locally, testing the endpoints,
understanding and explaining the auth flow.

**Not yet built (next sessions):** Events/venues/categories CRUD, booking logic
with capacity control, organizer/admin authorization checks on events, React
frontend, responsive design, testing.

---

## Session 2 — Venues & Categories CRUD

**Prompt:** "Build the Venues & Categories CRUD (Roadmap Step 5). Follow the
same model/controller/routes pattern as the existing auth files
(`userModel.js`, `authController.js`, `authRoutes.js`). Both entities need:
public GET (list + single) so guests can browse/filter events by them, and
admin-only POST/PUT/DELETE using the existing `requireRole('administrator')`
middleware. Use the fields already defined in `schema.sql` — categories have
`name`/`description`, venues have `name`/`address`/`city`/`capacity`. Wire the
new routes into `app.js`."

**AI response summary / generated artifacts:**

- Generated `models/categoryModel.js` and `models/venueModel.js` — raw SQL
  query functions (`findAll`, `findById`, `create`, `update`, `delete`),
  mirroring `userModel.js`.
- Generated `controllers/categoryController.js` and
  `controllers/venueController.js` — request handling, input validation, and
  error responses (404 not found, 409 on duplicate category name, 400 on
  invalid venue capacity).
- Generated `routes/categoryRoutes.js` and `routes/venueRoutes.js` — public
  `GET` routes (list + single), admin-gated `POST`/`PUT`/`DELETE` routes using
  `requireRole('administrator')`.
- Wired both route files into `app.js` under `/api/categories` and
  `/api/venues`.
- Syntax-checked all new/changed files with `node --check`.

**Design decisions made and rationale (for oral defense):**

- Public reads / admin-only writes: guests and users need category and venue
  lists to search/filter events (a required feature per the assignment brief),
  but only admins manage the reference data itself.
- Reused the existing `requireRole('administrator')` middleware rather than
  writing new authorization logic, keeping RBAC centralized in one place.
- Updates use SQL `COALESCE(new_value, existing_column)` so a client can send
  a partial update (e.g. just `description`) without first fetching and
  resending every field.
- Duplicate category names are caught via Postgres error code `23505`
  (unique constraint violation) and converted to a clean `409 Conflict`
  instead of leaking a raw database error.
- Built Venues & Categories before Events (even though the original roadmap
  draft listed Events first) because `events.category_id` and
  `events.venue_id` are foreign keys — Events CRUD can't be meaningfully
  tested without reference rows to point at, and the event-creation form
  needs these lists for its dropdowns.

**Student-driven:** Reviewing the generated files and pattern, confirming the
access-rule design (public read / admin write) matched the assignment's role
model, running `node --check` verification, deciding the build order
(venues/categories before events).

**Not yet built (next sessions):** Events CRUD, booking logic with capacity
control, organizer/admin authorization checks on events, React frontend,
responsive design, testing.

---

## Session 3 — Events CRUD

**Prompt:** "ok lets do step 6, events crud. same pattern as
venues/categories. public GET with search/filter (keyword, category, venue,
date, availability). organizers can only edit/delete their own events, admin
can do any event. everyone else read only. use the fields already in
schema.sql"

**AI response summary / generated artifacts:**

- Generated `models/eventModel.js` — `findAll` (with dynamic keyword/
  category/venue/date-range/availability filters built as parameterized SQL),
  `findById`, `create`, `update`, `delete`. Queries join `categories` and
  `venues` for display names and compute `seats_remaining` via a `LEFT JOIN`
  on `bookings` (`max_seats - SUM(active seats_booked)`), even though
  bookings don't exist yet (Step 7) — works correctly with zero bookings too.
- Generated `controllers/eventController.js` — input validation (required
  fields, `endDatetime > startDatetime`, positive integer `maxSeats`, valid
  `status` enum), and the organizer-or-admin ownership check on update/delete.
- Generated `routes/eventRoutes.js` — public `GET` routes; `POST` gated by
  `requireRole('organizer', 'administrator')`; `PUT`/`DELETE` gated by
  `requireAuth` only, since the ownership check needs the specific row's
  `organizer_id` and can't be decided by role alone.
- Wired `eventRoutes` into `app.js` under `/api/events`.
- Syntax-checked all new/changed files with `node --check`.

**Design decisions made and rationale (for oral defense):**

- Ownership check (`existing.organizer_id === req.user.id`) lives inside the
  controller, not as route middleware, because it depends on data (which row
  is being touched), unlike the pure role checks (`requireRole`) used for
  Venues/Categories and for who may create events at all.
- Admin bypasses the ownership check entirely (`isOwner || isAdmin`), matching
  the assignment's "administrator has full control" rule.
- The event creator always becomes `organizer_id`, whether the creating
  account is role `organizer` or `administrator` — keeps event ownership
  unambiguous even when an admin creates an event directly.
- Public listing defaults to `status = 'active'` unless a status filter is
  explicitly passed, so guests browsing events don't see cancelled/completed
  ones by default, while an organizer/admin can still query other statuses.
- `seats_remaining` is computed with a `LEFT JOIN` + `COALESCE` against
  `bookings` rather than stored as a column, so it's always accurate and
  never goes stale — no separate "seats booked" counter to keep in sync.
- Validation (required fields, date ordering, positive `maxSeats`) mirrors
  the `NOT NULL`/`CHECK` constraints already in `schema.sql`, so bad input is
  rejected with a clear 400 message before ever reaching the database.

**Student-driven:** Specified the access-rule requirements (organizer-owns-
own-events, admin overrides, everyone else read-only) and the filter set
(keyword, category, venue, date, availability) up front in the prompt;
reviewing the ownership-check logic and confirming it matches the assignment
brief; running `node --check` verification.

**Not yet built (next sessions):** Booking logic with race-condition-safe
capacity control, React frontend, responsive design, testing.

---

## Session 4 — Manual backend verification (Steps 5 & 6)

**Prompt:** "Can you test the backend and make sure everything's working
properly? You'll probably need to set up PostgreSQL for that — maybe just
put it in Docker." — following a discussion about whether code that
"should work" based on pattern-matching had actually been verified (it
hadn't — only `node --check` syntax validation had been run up to this
point).

**AI response summary / what was done:**

- No native PostgreSQL was installed locally; used the machine's existing
  (but not running) Docker Desktop install to start a disposable
  `postgres:16-alpine` container (`web2-postgres`) instead of requiring a
  native Postgres install.
- Created `backend/.env` (gitignored) pointing at the container, ran
  `npm install`, `npm run db:init` (schema applied cleanly on first try —
  confirms `schema.sql` itself is valid), and started the dev server.
- Ran a full manual test pass against the live API with `curl`:
  - Auth: register as each self-registerable role, confirmed
    `role: "administrator"` in a register request is silently downgraded
    (privilege-escalation block works), logged in all test accounts.
  - Categories/Venues: public `GET` returns seed data; non-admin `POST`
    correctly blocked (403); admin create succeeds (201); duplicate category
    name correctly caught (409); invalid venue capacity correctly rejected
    (400).
  - Events: organizer create succeeds with correct joined
    `category_name`/`venue_name`/`seats_remaining`; non-organizer/admin
    create blocked (403); invalid date order and missing required fields
    rejected (400); **a second organizer's edit/delete attempt on another
    organizer's event correctly blocked (403)**; the actual owner's edit
    succeeds; **an admin's edit of someone else's event succeeds** (override
    works); default listing hides `cancelled` events while an explicit
    `?status=` filter still shows them; keyword/category/venue/date-range/
    availability filters all returned correct subsets; nonexistent event
    `GET` returns 404; owner delete succeeds and the event 404s afterward.
- Result: every test case passed on the first run — no bugs found or fixed.

**Design decisions made and rationale (for oral defense):**

- Chose Docker over a native PostgreSQL install for local testing since
  Docker was already present on the machine — keeps the test database fully
  disposable/reproducible without touching system-level software.
- Test plan deliberately targeted the highest-risk logic first: the
  organizer-ownership check on Events, since it's the first authorization
  rule in the project that depends on row data rather than just the caller's
  role, and the core business rule most likely to have an off-by-reference
  bug (comparing the wrong ids, or missing the admin-override branch).

**Student-driven:** Raised the question of whether "should work" is the same
as "tested and confirmed working" (it isn't) and requested this verification
pass before moving on to Bookings, rather than assuming the pattern-matched
code was correct without running it.

**Not yet built (next sessions):** Booking logic with race-condition-safe
capacity control (Step 7), React frontend, responsive design, full edge-case
testing (Step 11 — concurrent booking attempts specifically depend on
Bookings existing first).

---

## Session 5 — Bookings, with a corrected concurrency design

**Prompt:** "ok lets do step 7, bookings. same pattern as before — model/
controller/routes. registered users can book seats on an event. the capacity
check needs to be one atomic operation (an INSERT...SELECT with the
seat-count check built into the WHERE, not a separate check-then-insert) so
it's safe even if two people try to book the last seat at the same time.
users can view and cancel their own bookings. organizers can view bookings on
their own events. admins can see and manage everything. block booking if not
logged in, if the event's not active, or if it's already full."

**Design correction before building:** The AI initially proposed the
`INSERT ... SELECT` pattern named in the prompt, then caught that this
approach is **not actually race-condition-safe** — a plain `SELECT`
(including one nested inside an `INSERT`) does not lock any rows, so two
simultaneous requests can both read "1 seat free," both pass the check, and
both insert, overbooking the event. This was flagged and corrected before
any code was written. The student was given the choice between (a) adding a
`seats_booked` counter column to `events` so a single `UPDATE` statement
provides real atomicity via Postgres's row-level locking, or (b) an explicit
`SELECT ... FOR UPDATE` transaction with no schema change. The student chose
(a).

**AI response summary / generated artifacts:**

- Modified `db/schema.sql` — added `events.seats_booked` (running counter,
  `CHECK (seats_booked >= 0)`, `CHECK (seats_booked <= max_seats)`).
- Modified `models/eventModel.js` — `seats_remaining` is now computed
  directly from `max_seats - seats_booked` instead of a `LEFT JOIN`/`SUM`
  over `bookings`, since the counter is now the single source of truth.
- Generated `models/bookingModel.js`:
  - `create`: wraps two statements in one DB transaction. First, an atomic
    `UPDATE events SET seats_booked = seats_booked + $1 WHERE ... AND
    seats_booked + $1 <= max_seats` — Postgres locks the event row for the
    statement's duration, so a second concurrent request waits, then
    re-evaluates the `WHERE` against the first request's already-committed
    result. If it affects zero rows, the event was full/inactive/missing and
    the transaction rolls back before any booking row is written. Only then
    is the `bookings` row inserted.
  - `cancel`: also transactional — marks the booking cancelled and returns
    the seats to `events.seats_booked` in the same transaction, so the two
    can never drift out of sync.
  - `findByUser`, `findByEvent`, `findAll`, `findById` for the various view
    permissions.
- Generated `controllers/bookingController.js` and `routes/bookingRoutes.js`:
  `POST /api/bookings` (any authenticated role), `GET /api/bookings/me` (own
  history), `GET /api/bookings/event/:eventId` (event's organizer or admin),
  `GET /api/bookings` (admin-only, all bookings), `DELETE /api/bookings/:id`
  (own booking, or admin).
- Wired `bookingRoutes` into `app.js` under `/api/bookings`.
- Dropped and recreated the local test database to apply the schema change,
  then ran a full manual + concurrency test pass:
  - Auth/validation: booking without a token (401), nonexistent event (404),
    missing `eventId` (400), non-positive `seatsBooked` (400) — all correct.
  - **Concurrency test: fired 10 simultaneous `POST` requests at an event
    with `maxSeats: 1`. Exactly 1 succeeded (201), the other 9 correctly
    rejected (409). Verified directly in Postgres afterward:
    `seats_booked = 1`, exactly one row in `bookings`** — no overbooking,
    no phantom state.
  - Cancel: non-owner blocked (403), owner succeeds, cancelling twice
    correctly rejected (400), seat count correctly returns to the event
    (confirmed via `GET`), and the freed seat was then booked by a different
    user successfully.
  - Access control: non-organizer blocked from viewing another organizer's
    event bookings (403); actual organizer succeeds; non-admin blocked from
    the admin-only list-all endpoint (403); admin succeeds.
  - Booking a `cancelled` event correctly rejected (409).
- Result: every test passed after the design correction; no bugs found in
  the corrected implementation.

**Design decisions made and rationale (for oral defense):**

- The `seats_booked` counter is denormalized (derivable in principle from
  summing active bookings) but is kept as the authoritative value
  specifically because a single `UPDATE` on it is what makes Postgres's
  row-level locking do the concurrency-safety work — no explicit
  `SELECT ... FOR UPDATE` or serializable isolation level needed.
- `create` and `cancel` both wrap two SQL statements in one transaction
  (`pool.connect()` + `BEGIN`/`COMMIT`/`ROLLBACK`) rather than `pool.query`
  per statement, because the event-row update and the bookings-row
  insert/update must succeed or fail together — a crash between the two
  would otherwise silently desync the counter from reality.
- Booking creation is open to any authenticated role (not restricted to
  `registered_user`), since the assignment's only stated auth rule is
  "block booking by a non-authenticated user" — nothing prohibits an
  organizer or admin account from also holding a personal booking.
- The concurrency test specifically used `maxSeats: 1` with 10 parallel
  requests — the smallest capacity forces the sharpest possible contention,
  making it the hardest case to pass by accident.

**Student-driven:** Specified the access rules and block conditions up
front; picked the schema-change option once the AI flagged the original
"INSERT...SELECT" design as unsafe, rather than proceeding with a design
that only *looked* atomic; the general insistence (carried over from
Session 4) on verifying behavior rather than accepting "should work."

**Not yet built (next sessions):** React frontend (public pages, then
authenticated dashboards), responsive design pass, remaining Step 11
edge-case testing (cross-organizer attempts already covered in Sessions 3–4;
booking-while-logged-out and full-event blocking now covered in this
session).

---

## Session 6 — React frontend, public pages

**Prompt:** "alright lets move to step 8, React frontend — public pages —
event list/grid, search & filter UI, event detail page, login/register
pages."

**AI response summary / generated artifacts:**

- Scaffolded `frontend/` with Vite + React (Create React App is deprecated;
  Vite is React's current official recommendation) and installed
  `react-router-dom` for routing. No UI framework/component library added —
  plain CSS, consistent with the backend's "minimal dependencies, use what's
  actually taught" approach already established in `CLAUDE.md`.
- `src/api/client.js` — a single `fetch` wrapper used by every API call:
  attaches the JWT when present, parses JSON, and throws a plain `Error`
  using the backend's own error message on any non-2xx response, so every
  page can just `try/catch` one call instead of checking `response.ok`
  itself. `src/api/{auth,events,categories,venues}.js` build on top of it.
- `src/context/AuthContext.jsx` — holds `{ token, user }`, persists them to
  `localStorage` so a refresh doesn't log the user out, and exposes
  `login`/`register`/`logout`.
- `src/components/`: `Navbar` (shows login/register links or the logged-in
  user + logout button), `EventCard` (grid item with a "Sold out" state when
  `seats_remaining === 0`), `EventFilters` (keyword/category/venue/date/
  availability form, reads category and venue options live from the API).
- `src/pages/`: `EventListPage` (fetches `/events` with the current filter
  state, re-fetches whenever filters change), `EventDetailPage` (full event
  info by route param; shows "Log in to book a seat" for guests since
  booking itself is Step 9's scope, not Step 8's), `LoginPage`/
  `RegisterPage` (forms wired to `AuthContext`).
- `App.jsx`/`main.jsx` wire up `BrowserRouter` + `AuthProvider` + routes.
- Verified with a full Playwright run against the live backend (no project
  "run" skill existed yet, so one was improvised for this session — see
  note below): event list loads and shows exactly the active events from
  the real API; keyword search correctly narrows results; clicking a card
  navigates to its detail page with the right data; login updates the
  navbar and persists; logout reverts it; a wrong password shows the
  backend's actual error message in the UI; register page renders. Zero
  unexpected console/page errors (the one console entry captured was the
  browser logging the *intentional* failed-login network response, which
  the app's own error handling already displayed correctly).

**Design decisions made and rationale (for oral defense):**

- The API client centralizes error handling in one place
  (`api/client.js`) rather than each page handling `fetch` differently —
  every page's error state is just "the Error's `.message`", which is
  literally the backend's own validation/authorization message, keeping
  frontend and backend error text consistent without duplicating strings.
- Auth state lives in React Context + `localStorage`, not Redux or another
  state library — the auth surface here (token, user, three actions) is
  small enough that Context is the right level of complexity, not an
  under- or over-engineered choice.
- `EventDetailPage` deliberately does not implement the booking action
  itself — that belongs to Step 9 (authenticated areas) per the roadmap's
  own split between "public pages" and "authenticated areas"; adding it
  here would blur that boundary.
- No project "run" skill existed for this repo, so a throwaway Playwright
  script was written for this session's verification pass rather than
  skipped — consistent with the Session 4 principle that "should work" is
  not the same as "verified."

**Student-driven:** Specified the exact Step 8 scope from the roadmap
(event list/grid, search & filter, detail page, login/register) rather than
leaving it open-ended; the ongoing insistence on actually verifying behavior
(carried over from Sessions 4–5) rather than accepting an unverified build.

**Not yet built (next sessions):** React frontend authenticated areas
(Step 9 — booking action, user's bookings dashboard, organizer's event
management dashboard, admin dashboard), responsive design pass (Step 10),
remaining Step 11 edge-case testing.

---

## Session 7 — React frontend, authenticated areas

**Prompt:** "alright lets move to step 9, React frontend — authenticated
areas — user's bookings dashboard, organizer's event management dashboard,
admin dashboard (users/events/venues/categories/bookings CRUD UI)." Scoped
into an agreed build order before starting: (1) a missing backend piece,
(2) booking flow + user dashboard, (3) organizer dashboard, (4) admin
dashboard — each verified before moving to the next.

**AI response summary / generated artifacts:**

- **Backend gap found and filled first:** the admin dashboard needs to
  manage users, but only `/api/auth` (register/login/me) existed —
  `userModel.js`'s `findAll`/`updateRole`/`delete` (written in Session 1)
  were never wired to a controller/routes. Added
  `controllers/userController.js` + `routes/userRoutes.js`: admin-only
  `GET /api/users` (list), `PUT /api/users/:id/role` (change role — the
  actual intended path for creating an administrator account, since
  self-registration blocks that role), `DELETE /api/users/:id` (with a
  self-delete guard so an admin can't lock themselves out).
- **Booking flow:** added `api/bookings.js`, wired an actual booking form
  into `EventDetailPage` (seats input + submit, calling the real
  `POST /api/bookings`, re-fetching the event afterward so
  `seats_remaining` reflects the booking immediately), and built
  `MyBookingsPage` (list own bookings, cancel an active one). Added
  `ProtectedRoute` (redirects to `/login` if not authenticated; optionally
  restricts by role) to gate `/my-bookings`.
- **Organizer dashboard** (`OrganizerDashboardPage`, gated to
  `organizer`/`administrator` via `ProtectedRoute`): list own events in
  *any* status, create/edit (`EventForm`, a shared component for both),
  delete (with confirm), and an on-demand "View Bookings" panel per event.
  Required a small backend change: `GET /api/events` always filtered by a
  single status (default `active`); added a `status=all` bypass so an
  organizer can see their cancelled/completed events too, not just active
  ones. Also added a friendlier 400 (instead of a raw DB constraint error)
  when editing `maxSeats` below the event's already-booked count.
- **Admin dashboard** (`AdminDashboardPage`, gated to `administrator`
  only), tabbed across 5 panels: Users (role dropdown per row, disabled for
  the admin's own account; delete, blocked for self), Events (every event
  in the system regardless of organizer, reusing `EventForm` — required
  joining `users` into `eventModel`'s query so the UI can show *whose*
  event it is, not just an opaque `organizer_id`), Categories, Venues
  (full CRUD, inline create/edit forms), Bookings (every booking in the
  system, admin can cancel any of them).
- **Bug found and fixed during this session's own verification** (not
  left for later): `GET /api/events?status=all` with no other filter
  (exactly the admin dashboard's plain "show all events" call) returned a
  500. Cause: the query builder always joined filter conditions with
  `AND`, and skipping the status filter for `status=all` could leave the
  conditions list completely empty, producing invalid SQL
  (`WHERE  ORDER BY ...`). This had gone unnoticed earlier because every
  prior use of `status=all` (the organizer dashboard) also passed
  `organizerId`, so the conditions list was never empty in those calls.
  Fixed by seeding the conditions list with an always-true `1=1` base
  clause. Re-verified afterward: the exact failing call now returns all 5
  events correctly, and both pre-existing behaviors (default active-only
  listing, and `organizerId` + `status=all` together) still work
  unchanged.
- Verified the entire step with Playwright against the live backend:
  role-gating on all three protected routes (a regular user bounced from
  `/organizer`, an organizer bounced from `/admin`, both redirects
  confirmed by URL); booking 2 seats and watching `seats_remaining` update
  live; cancelling a booking and watching the seat count return; an
  organizer creating/editing/deleting their own event and viewing its
  (empty) bookings list; confirming org2's dashboard never shows org1's
  events (proper per-organizer isolation); an admin promoting/demoting a
  user's role live, unable to touch their own role or delete their own
  account; full category/venue CRUD; an admin successfully editing another
  organizer's event; the admin bookings tab listing every booking in the
  system. Zero unexpected console/page errors on the final pass.

**Design decisions made and rationale (for oral defense):**

- `ProtectedRoute` is a single reusable component (not three separate
  guards) parameterized by an optional `roles` array — the same pattern
  gates `/my-bookings` (any logged-in user), `/organizer`
  (organizer/admin), and `/admin` (admin only), mirroring how
  `requireAuth`/`requireRole` are reused across the backend rather than
  writing bespoke checks per route.
- The booking form re-fetches the event after a successful booking instead
  of assuming the new seat count — the backend's atomic `UPDATE` is the
  actual source of truth (see Session 5), so the frontend treats its own
  optimistic state as untrustworthy until confirmed by a fresh read.
- Admin's Events panel intentionally reuses the exact same `EventForm`
  and `updateEvent`/`deleteEvent` calls as the organizer dashboard, rather
  than a separate "admin event edit" implementation — the backend already
  allows admin to bypass the ownership check (Session 3), so the frontend
  needed no special-casing, just a query that doesn't scope by
  `organizerId`.
- The `1=1` bug is being kept as a documented example of *why* the
  Session 4 "should work isn't the same as verified" principle
  matters in practice: this specific bug could not have been found by
  code review alone in a way that felt confident — it only failed under a
  specific, easy-to-miss combination of filters, and was caught because
  every new piece got driven end-to-end rather than merely built.

**Student-driven:** Agreed the four-piece build order up front rather than
letting everything get built and tested at once; specified the exact Step 9
scope from the roadmap; the standing insistence on real verification (which
is precisely what surfaced the `status=all` bug this session).

**Not yet built (next sessions):** Responsive design pass (Step 10),
remaining Step 11 edge-case testing, final documentation pass (Step 12).

---

## Session 8 — Responsive design pass

**Prompt:** "step 10 we go — Responsive design pass — verify/adjust layouts
at desktop, tablet, and mobile breakpoints."

**AI response summary / what was done:**

- Rather than eyeballing screenshots page by page, wrote a Playwright script
  that measures `document.documentElement.scrollWidth` vs `clientWidth` at
  three breakpoints (1280px desktop, 768px tablet, 375px mobile) across
  every page in the app (guest event list, login, register, event detail
  with the booking form, my bookings, organizer dashboard both idle and
  with the create form open, and all 5 admin dashboard tabs) — 36
  page/breakpoint combinations total, checked automatically rather than by
  inspection.
- **Result:** exactly one real horizontal-overflow bug, isolated to one
  page: the event create/edit form (`EventForm`, shared by both the
  organizer and admin dashboards) at the 375px mobile breakpoint —
  95px of overflow. Every other page/breakpoint combination, including the
  admin dashboard's data table, had zero overflow already, because the
  existing layout was already built on flexbox `flex-wrap` and CSS Grid
  `auto-fill` (Sessions 6–7) rather than fixed widths, and the admin table
  already used its own `overflow-x: auto` wrapper rather than letting wide
  content push the whole page wider.
- **Root cause:** `EventForm`'s two-column rows (Category/Venue,
  Start/End datetime) had no `flex-wrap`, and `<input type="datetime-local">`
  has a fairly wide native minimum rendering width that refuses to shrink
  enough to fit two side by side in a ~307px-wide mobile form panel.
- **Fix, in two parts:**
  1. Added `flex-wrap: wrap` and `flex: 1 1 140px; min-width: 0` to the row
     children as a general safety net.
  2. Added an explicit `@media (max-width: 600px)` breakpoint that forces
     the row to `flex-direction: column` on small screens — added
     deliberately as a real breakpoint (not just relying on flex-wrap
     alone), since the assignment explicitly asks for verified breakpoint
     behavior, not just incidentally-fluid CSS.
- **Second bug caught immediately by the student while reviewing the fix's
  screenshot, before it was reported as done:** the first version of the
  mobile fix left every stacked field with a large, obviously-wrong empty
  gap underneath it. Cause: `flex: 1 1 140px` was written assuming
  horizontal layout, where `140px` is a sensible minimum *width* — once the
  row became a column, that same `140px` became a minimum *height* instead,
  forcing every stacked label into an oversized box regardless of its
  actual content height. Fixed by resetting `flex-basis: auto` on the
  label inside the same mobile media query.
- Re-ran the full 36-combination overflow check after each fix. Final
  state: zero horizontal overflow on any page at any breakpoint, and a
  visual re-screenshot confirmed the mobile form now stacks with normal,
  tight spacing — no regression to the desktop/tablet side-by-side layout.

**Design decisions made and rationale (for oral defense):**

- Measuring `scrollWidth` vs `clientWidth` programmatically, rather than
  only reviewing screenshots, is what actually caught the bug with
  confidence — a screenshot at exactly 375px can look fine while still
  having a few pixels of real overflow that only becomes obvious on an
  actual narrow device where it causes visible horizontal scrolling.
- Chose to add an explicit breakpoint (`max-width: 600px`) rather than
  rely purely on `flex-wrap`'s implicit wrapping threshold — a named
  breakpoint is both more predictable (wrapping happens at a chosen width,
  not whenever content happens to run out of room) and clearer to point to
  directly when asked "where are your breakpoints" in the defense.
- Most of the app needed no changes at all for this step, because the
  responsive groundwork (flex-wrap on the navbar/filters/dashboard rows,
  CSS Grid auto-fill on the event grid, a dedicated scroll container for
  the admin table) was already built in during Sessions 6–7, rather than
  bolted on afterward — this pass mainly served to verify that decision
  held up, and it found only the one gap.

**Student-driven:** Caught the second bug (the oversized stacked-field gaps)
directly from the fix's own screenshot before it was reported as resolved,
rather than accepting the first fix at face value — the same "verify, don't
assume" pattern applied to reviewing an AI-provided fix, not just an
AI-provided feature.

**Not yet built (next sessions):** Step 11 edge-case testing (concurrent
booking already verified in Session 5; cross-organizer attempts verified in
Sessions 3–4, 7; remaining: a final consolidated pass), final documentation
pass (Step 12).

---

## Session 9 — Testing & edge cases (consolidated pass)

**Prompt:** "step 11, Testing & edge cases — concurrent booking attempts,
cross-organizer edit attempts, booking while logged out, booking a full/
cancelled event."

**AI response summary / what was done:**

Each of the four required edge cases had already been individually verified
in earlier sessions (concurrency in Session 5, cross-organizer ownership in
Sessions 3–4 and 7, logged-out/full/cancelled booking in Sessions 5 and 7),
but Step 11 is its own roadmap item, so this session ran a single fresh,
consolidated pass against the live backend rather than just citing the
earlier results — giving this step its own direct evidence.

- **Concurrent booking attempts:** created a fresh 1-seat event, fired 15
  truly simultaneous `POST /api/bookings` requests at it. Result: exactly
  1× `201`, 14× `409`. Confirmed independently at the database level:
  `seats_booked = 1/1`, exactly one `active` row in `bookings` for that
  event — no drift between the HTTP-level result and the actual data.
- **Cross-organizer edit attempts:** org1 created an event; org2 (a
  different organizer) attempted both `PUT` (edit) and `DELETE` on it.
  Both correctly rejected with `403`, and the event's title/existence was
  confirmed unchanged afterward.
- **Booking while logged out:** attempted a booking with no `Authorization`
  header at all (`401`), and separately with a syntactically invalid/
  garbage JWT (also `401`, not a crash) — confirming
  `attachUserIfPresent`'s try/catch around token verification degrades
  gracefully to "not logged in" rather than erroring.
- **Booking a full event, and a cancelled event:** attempted to book the
  now-full 1-seat event from the concurrency test (`409`), then cancelled a
  separate event and attempted to book that (`409`).
- All four passed cleanly on this run; no bugs found or fixed this session.

**Design decisions made and rationale (for oral defense):**

- Testing the same four cases fresh here, rather than only pointing back
  at earlier sessions, matters specifically because Step 7 (bookings) and
  Step 9 (dashboards) touched overlapping code paths at different points —
  a regression introduced by later work could have silently broken an
  earlier guarantee. Running everything again against the *current* code
  is what actually confirms nothing regressed, rather than assuming
  earlier results still hold.
- The garbage-token check was added beyond the roadmap's literal four
  cases because "logged out" and "sent a malformed token" are subtly
  different code paths (`req.user` simply never getting set, vs.
  `jwt.verify` throwing partway through) — worth confirming both fail
  safely rather than assuming the second implies the first.

**Student-driven:** Directed which four edge cases to prioritize (matching
`REQUIREMENTS.md`'s explicit "core business rules" list) and expected a
real, fresh test run rather than a recap of past sessions.

**Not yet built (next sessions):** Final documentation pass (Step 12) —
architecture overview, setup instructions, finalizing this log.

---

## Session 10 — Final documentation pass

**Prompt:** "Final documentation pass — architecture overview, setup
instructions, finalize docs/ai-usage-log.md. lets do it"

**AI response summary / generated artifacts:**

- Audited existing docs first rather than assuming what was missing:
  found there was no root `README.md` at all, `frontend/README.md` was
  still the unedited default Vite template boilerplate (never replaced
  since the frontend was scaffolded in Session 6), and `backend/README.md`
  only documented the auth endpoints — nothing for categories, venues,
  events, bookings, or users, despite all of those being built by Session
  9.
- Generated `docs/ARCHITECTURE.md` — a new document covering the layered
  backend pattern (routes → controllers → models → db) with a concrete
  request-flow example, the auth/RBAC design (`attachUserIfPresent` /
  `requireAuth` / `requireRole` / data-dependent ownership checks) with a
  full role permission matrix, the database schema's entity relationships,
  a dedicated section on the booking concurrency mechanism (the atomic
  `UPDATE` pattern from Session 5, including the SQL and why the naive
  `SELECT`-based version fails), and the frontend's structure
  (`ProtectedRoute`, the `api/` client layer, why Context was chosen over
  Redux).
- Rewrote `backend/README.md`'s setup section to include the Docker
  Postgres option actually used for local development (Sessions 4–9), and
  added a full API reference table for every route built since — organized
  by entity, with an access-level column (public / any / role name /
  owner) for each endpoint.
- Replaced `frontend/README.md` entirely (previously 100% generic
  boilerplate) with real project content: setup steps, a route/page table
  with access levels, and the actual folder structure.
- Created a root `README.md` — the landing point for anyone opening the
  repo: project description, stack, a copy-pasteable quick start for
  running both halves, a documentation map linking every doc in the repo
  to what it covers, and a condensed role table.
- Finalizing this log (this entry, plus the closing summary below).

**Design decisions made and rationale (for oral defense):**

- `ARCHITECTURE.md` is kept separate from the per-package READMEs
  deliberately: the READMEs answer "how do I run this," `ARCHITECTURE.md`
  answers "how does this work and why" — the latter is what an oral
  defense actually probes, so it's written as a single document that can
  be read start to finish rather than pieced together from setup guides.
- The booking concurrency section in `ARCHITECTURE.md` restates the
  Session 5 mechanism in full (not just a pointer to the log) because it's
  the single most likely thing to be asked about in detail, and shouldn't
  require digging through a 10-session log to re-explain during a defense.
- Root `README.md`'s "Documentation map" table exists so a grader (or the
  student, months later) has one place that says which document answers
  which question, rather than having to guess whether something is in
  `CLAUDE.md`, `REQUIREMENTS.md`, or a specific session's log entry.

**Student-driven:** Requested this pass following the assignment's own
roadmap wording, after all 11 prior steps were complete and verified.

**Not yet built:** Nothing outstanding on the roadmap — all 12 steps are
now complete. See the closing summary below.

---

## Project summary (Option 2 disclosure — closing statement)

All 12 roadmap steps are complete as of Session 10. This log contains, for
every real build/coding session: the prompt(s) given, a summary of what was
generated, which parts were AI- vs. student-driven, and the design
decisions with their rationale — satisfying the assignment's Option 2
requirement of a full AI interaction history, task breakdown, and build
order.

**Session index:**

| # | Session | What got built |
|---|---|---|
| 1 | Stack selection & backend scaffold | DB schema, backend folder structure, connection pool, auth (register/login/me), JWT, RBAC middleware |
| 2 | Venues & Categories CRUD | Public-read/admin-write CRUD for both entities |
| 3 | Events CRUD | Search/filter, organizer-owns-own-events authorization |
| 4 | Manual backend verification | First real test pass against a live Postgres DB (Docker) — confirmed Steps 5–6 |
| 5 | Bookings, with a corrected concurrency design | Atomic seat-capacity locking; a flawed first design was caught and replaced before being built; verified under real concurrent load |
| 6 | React frontend, public pages | Event list/filter/detail, login/register, API client layer, auth context |
| 7 | React frontend, authenticated areas | Booking flow, user/organizer/admin dashboards; found and fixed a real backend bug (`status=all` SQL error) during its own verification |
| 8 | Responsive design pass | Found and fixed a mobile layout overflow bug (and a second bug in the first fix, caught by the student) |
| 9 | Testing & edge cases | Consolidated fresh re-verification of all four required edge cases |
| 10 | Final documentation pass | Architecture overview, setup docs, root README, this closing summary |

**Tools/plugins used throughout:** Claude Code (Anthropic) as the primary
AI coding assistant; Docker (to run a disposable local PostgreSQL instance
for testing, since no native Postgres install existed on the development
machine); Playwright (headless-browser scripts written to actually drive
and verify the frontend, rather than assuming it worked once it compiled).

**A pattern worth naming for the oral defense:** the recurring theme across
this log is that "should work" was repeatedly treated as insufficient on
its own — Sessions 4, 5, 7, 8, and 9 each involve either running real
verification that wasn't strictly asked for, or catching a design/
implementation flaw (the unsafe `INSERT...SELECT` concurrency design in
Session 5, the `status=all` SQL bug in Session 7, the two mobile layout
bugs in Session 8) before or immediately after it shipped, rather than
after the fact. Using AI assistance did not substitute for understanding
the resulting code — every design decision recorded above has a stated
reason, and every claim of "this works" in this log is backed by an actual
test run recorded alongside it.
