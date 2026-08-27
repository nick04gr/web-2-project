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
