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
