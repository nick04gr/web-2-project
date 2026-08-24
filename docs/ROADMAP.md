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
- [ ] **5. Venues & Categories CRUD** — mostly admin-managed; needed before
      Events since events reference them. Simple model/controller/routes,
      same pattern as auth.
- [ ] **6. Events CRUD** — public GET (with search/filter: keyword, category,
      date, venue, availability); organizer-only create/edit/delete on their
      own events (`organizer_id === req.user.id`); admin can touch any event.
- [ ] **7. Bookings** — create booking (auth required), capacity check must be
      race-condition safe (transaction + `SELECT ... FOR UPDATE`, or an
      equivalent atomic check), user views/cancels own bookings, organizer
      views bookings for their events, admin full access.
- [ ] **8. React frontend — public pages** — event list/grid, search &
      filter UI, event detail page, login/register pages.
- [ ] **9. React frontend — authenticated areas** — user's bookings
      dashboard, organizer's event management dashboard, admin dashboard
      (users/events/venues/categories/bookings CRUD UI).
- [ ] **10. Responsive design pass** — verify/adjust layouts at desktop,
      tablet, and mobile breakpoints.
- [ ] **11. Testing & edge cases** — concurrent booking attempts, cross-
      organizer edit attempts, booking while logged out, booking a full/
      cancelled event.
- [ ] **12. Final documentation pass** — architecture overview, setup
      instructions, finalize `docs/ai-usage-log.md`.

## Current focus

Step 5 (Venues & Categories CRUD), then Step 6 (Events CRUD). Bookings (7)
depend on Events existing.
