# Event Booking App — Frontend

React (Vite) single-page app. Talks to the backend API over HTTP — see
`../docs/ARCHITECTURE.md` for how the two fit together.

## Setup

1. Install dependencies:
   ```
   npm install
   ```
2. Copy `.env.example` to `.env` (defaults already point at the backend
   running locally on port 4000):
   ```
   cp .env.example .env
   ```
3. Make sure the backend is running first (see `../backend/README.md`).
4. Run the dev server:
   ```
   npm run dev
   ```
   Opens at `http://localhost:5173`.

## Pages / routes

| Route | Access | Description |
|---|---|---|
| `/` | public | Event list/grid with search & filter |
| `/events/:id` | public | Event detail; booking form appears for logged-in users |
| `/login`, `/register` | public | Auth forms |
| `/my-bookings` | any logged-in user | View/cancel own bookings |
| `/organizer` | organizer, administrator | Manage own events, view bookings per event |
| `/admin` | administrator | Tabbed dashboard: Users, Events, Categories, Venues, Bookings |

## Structure

```
src/
  api/            One file per entity (auth, events, bookings, categories,
                   venues, users) -- each a thin wrapper around the shared
                   fetch helper in api/client.js.
  context/         AuthContext.jsx -- login state (token + user), persisted
                   to localStorage.
  components/      Reusable UI: Navbar, EventCard, EventFilters, EventForm,
                   ProtectedRoute, and admin/* (per-entity admin panels).
  pages/           One component per route (see table above).
  App.jsx           Route definitions.
  main.jsx          Entry point: BrowserRouter + AuthProvider + App.
```

## Notes

- No UI framework/component library — plain CSS (`src/index.css`), matching
  the backend's "minimal dependencies" approach.
- `ProtectedRoute` (in `components/`) gates authenticated/role-restricted
  routes; see `../docs/ARCHITECTURE.md` for how it mirrors the backend's
  `requireAuth`/`requireRole` middleware.
