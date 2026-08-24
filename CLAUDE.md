# Project Context for Claude Code

Read this first, then the files it points to, before starting work.

## What this project is

University assignment (ECE_INF820 — Advanced Web Technologies, University of
Peloponnese): full-stack Event Management & Booking web app. Full
requirements are in **`docs/REQUIREMENTS.md`** — read that for the actual
spec (roles, entities, business rules, minimum functionality).

**AI usage disclosure: Option 2** (AI-assisted, fully documented). Every
coding session must append an entry to **`docs/ai-usage-log.md`** — prompts,
what was generated, AI- vs. student-driven split, design rationale. Only log
actual build/coding sessions, not general chat.

## Current status / what to do next

See **`docs/ROADMAP.md`** for the full step-by-step build plan with
checkboxes for what's done vs. not. Always check this file before starting
work so you pick up the right next step instead of guessing.

## Stack (decided — don't re-litigate unless the user asks)

- **Backend:** Node.js + Express
- **Database:** PostgreSQL via raw parameterized SQL with the `pg` package
  (no ORM — none was taught for Node in the course)
- **Frontend:** React
- **Auth:** JWT (stateless) + bcrypt

## Why these choices (needed for the student's oral defense — keep consistent)

- Raw SQL over an ORM: mirrors the "native SQL connection" approach taught
  in the course's PHP lectures, ported to `pg` for Node.
- JWT over sessions: stateless, natural fit with Express.
- Global `attachUserIfPresent` middleware + route-level `requireAuth` /
  `requireRole`: public routes work for guests, specific routes gated by
  role — matches the assignment's four roles.
- `administrator` excluded from public self-registration (only
  `registered_user` and `organizer` can self-register) to prevent privilege
  escalation.

## Folder structure convention (keep consistent for new entities)

```
backend/src/
  config/     # DB pool, env-driven config
  db/         # schema.sql, init script
  models/     # SQL query functions, one file per entity
  controllers/# request handlers / business logic
  routes/     # Express routers, map URLs -> controllers
  middleware/ # auth, RBAC, error handling
  utils/      # small shared helpers (jwt, etc.)
```
New entities (events, venues, categories, bookings) each get a model +
controller + routes file, same pattern as the existing auth files
(`userModel.js`, `authController.js`, `authRoutes.js`) — use those as the
reference example.

## How to run locally

See `backend/README.md` (npm install, .env setup, db:init, npm run dev).
