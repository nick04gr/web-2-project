# Requirements — ECE_INF820 Assignment

Source: assignment PDF "Ανάπτυξη Web Εφαρμογής Διαχείρισης Εκδηλώσεων και
Κρατήσεων Θέσεων" (Event Management & Booking Web App), 2025-2026. Summarized
here so Claude Code has the spec without needing the original PDF.

## Purpose

A full-stack web app (separate frontend/backend) for managing events and
seat bookings.

## Roles

- **Guest** (not logged in): browse/search/filter events, view event details.
  No booking.
- **Registered user**: everything a guest can do, plus create bookings
  (1+ seats per assignment's own rules), view booking history/active
  bookings, cancel a booking if the system's logic allows it.
- **Organizer**: create/view/edit/delete **only their own** events; view
  bookings related to their own events.
- **Administrator**: full control — CRUD on users, events, venues,
  categories, bookings.

## Event fields (minimum)

title, short description, full description, start datetime, end datetime,
venue, category, max seats, image(s)/poster, organizer info, status
(active / cancelled / completed).

## Core business rules (must enforce)

- Never allow bookings to exceed an event's capacity (race-condition safe).
- Block booking on an already-full event.
- Block booking by a non-authenticated user.
- Block an organizer from editing/deleting another organizer's event.

## Required minimum functionality

- Register / login / logout.
- View list of events (all users, including guests).
- Search and filter events (keyword, category, date, venue, availability —
  criteria of our choosing).
- View detailed info for each event.
- Create a booking (registered users only).
- View/manage a user's own bookings.
- Organizer: create/view/edit/delete only their own events.
- Organizer: view bookings tied to their events.
- Admin: full management of users, events, venues, bookings.
- Seat availability check to prevent overbooking.

## Non-functional requirements

- Clear frontend/backend separation.
- Modular development, good practices, documentation.
- Responsive design (desktop, tablet, mobile).
- Well-designed DB schema reflecting relationships between users, roles,
  organizers, events, venues, categories, bookings.

## Deliverable / grading notes (context, not code)

- Team of 1–2 students; if 2, individual contributions must be clearly
  documented and each member is individually questioned in the oral exam.
- Two AI-usage tracks: Option 1 (no AI tools, must declare so) or Option 2
  (AI-assisted, must fully document — **this project is Option 2**, see
  `docs/ai-usage-log.md`).
- Option 2 documentation must include: full AI interaction history, all
  prompts, all AI responses, any plugins/tools used, design material/text,
  task breakdown, build order, and which parts were AI- vs. student-driven.
- Using AI does not excuse not understanding the code/architecture — the
  student must be able to explain everything orally.
