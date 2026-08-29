# Event Management & Booking Web App

University assignment (ECE_INF820 — Advanced Web Technologies, University of
Peloponnese). A full-stack app for browsing events, booking seats, and
managing everything from events to users, with four roles: guest,
registered user, organizer, and administrator.

**AI usage disclosure: Option 2** (AI-assisted, fully documented). See
[`docs/ai-usage-log.md`](docs/ai-usage-log.md) for the complete build
history — every prompt, what was generated, and which parts were AI- vs.
student-driven.

## Stack

- **Backend:** Node.js + Express, PostgreSQL via raw parameterized SQL
  (`pg`, no ORM)
- **Frontend:** React (Vite)
- **Auth:** JWT + bcrypt

## Quick start

Two things need to run at once: the backend API and the frontend dev
server. Full details in each one's own README.

```
# 1. Backend (see backend/README.md for the database setup step)
cd backend
npm install
npm run db:init
npm run dev            # http://localhost:4000

# 2. Frontend, in a second terminal
cd frontend
npm install
npm run dev            # http://localhost:5173
```

## Documentation map

| Doc | What's in it |
|---|---|
| [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md) | The assignment spec — roles, business rules, minimum functionality |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | How the system is built: layered backend, auth/RBAC design, DB schema, the booking concurrency mechanism, frontend structure |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | Build plan with status checkboxes |
| [`docs/ai-usage-log.md`](docs/ai-usage-log.md) | Full AI-usage disclosure — every session's prompts, what was built, and design rationale |
| [`backend/README.md`](backend/README.md) | Backend setup + full API endpoint reference |
| [`frontend/README.md`](frontend/README.md) | Frontend setup + page/route reference |
| [`CLAUDE.md`](CLAUDE.md) | Original stack decisions and conventions (written for AI-assisted sessions, also a quick reference for the "why" behind each choice) |

## Roles at a glance

| | Guest | Registered user | Organizer | Administrator |
|---|:---:|:---:|:---:|:---:|
| Browse/search events | ✅ | ✅ | ✅ | ✅ |
| Book seats | ❌ | ✅ | ✅ | ✅ |
| Manage own events | – | – | ✅ | ✅ |
| Manage everything | ❌ | ❌ | ❌ | ✅ |

Full permission matrix: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
