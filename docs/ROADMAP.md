# Roadmap

Status of the build, in dependency order. Update checkboxes as work
completes. See `docs/REQUIREMENTS.md` for *why* each step matters and
`CLAUDE.md` for stack/convention decisions.

- [x] **1. Stack decision** — Node/Express + PostgreSQL (`pg`, raw SQL) + React.
- [x] **2. Database schema** — `backend/src/db/schema.sql`: users, categories,
      venues, events, bookings, enums, indexes, seed categories.
- [x] **3. Backend scaffold** — folder structure, Express app, connection pool,
      env config.
- [x] **4. Auth** — register/login/me, JWT, bcrypt, `requireAuth`/`requireRole`
      middleware, guest-friendly `attachUserIfPresent`.
- [x] **5. Venues & Categories CRUD** — mostly admin-managed; needed before
      Events since events reference them. Simple model/controller/routes,
      same pattern as auth.
- [x] **6. Events CRUD** — public GET (with search/filter: keyword, category,
      date, venue, availability); organizer-only create/edit/delete on their
      own events (`organizer_id === req.user.id`); admin can touch any event.
- [x] **7. Bookings** — create booking (auth required), capacity check must be
      race-condition safe (transaction + `SELECT ... FOR UPDATE`, or an
      equivalent atomic check), user views/cancels own bookings, organizer
      views bookings for their events, admin full access.
- [x] **8. React frontend — public pages** — event list/grid, search &
      filter UI, event detail page, login/register pages.
- [x] **9. React frontend — authenticated areas** — user's bookings
      dashboard, organizer's event management dashboard, admin dashboard
      (users/events/venues/categories/bookings CRUD UI).
- [x] **10. Responsive design pass** — verify/adjust layouts at desktop,
      tablet, and mobile breakpoints.
- [x] **11. Testing & edge cases** — concurrent booking attempts, cross-
      organizer edit attempts, booking while logged out, booking a full/
      cancelled event.
- [x] **12. Final documentation pass** — architecture overview, setup
      instructions, finalize `docs/ai-usage-log.md`.

## Current focus

All 12 steps complete. Remaining work, if any, is polish/extras beyond the
original plan — see `docs/ai-usage-log.md`'s closing summary for the full
build history.
