-- ============================================================
-- Event Booking App - Database Schema (PostgreSQL)
-- ============================================================

-- Roles: guest is implicit (not logged in). These are the roles
-- stored in the DB for actual accounts.
CREATE TYPE user_role AS ENUM ('registered_user', 'organizer', 'administrator');
CREATE TYPE event_status AS ENUM ('active', 'cancelled', 'completed');
CREATE TYPE booking_status AS ENUM ('active', 'cancelled');

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'registered_user',
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT
);

CREATE TABLE venues (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    address VARCHAR(255),
    city VARCHAR(100),
    capacity INTEGER, -- max physical capacity of the venue itself
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE events (
    id SERIAL PRIMARY KEY,
    organizer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    venue_id INTEGER REFERENCES venues(id) ON DELETE SET NULL,
    title VARCHAR(200) NOT NULL,
    short_description VARCHAR(300),
    description TEXT,
    start_datetime TIMESTAMP NOT NULL,
    end_datetime TIMESTAMP NOT NULL,
    max_seats INTEGER NOT NULL CHECK (max_seats > 0),
    -- Running counter of seats booked, kept in sync by the booking flow
    -- (incremented on create, decremented on cancel). Stored on the event
    -- row itself, not derived from summing bookings, because a single
    -- UPDATE on this column is what makes the capacity check atomic:
    -- Postgres locks the row for the duration of the UPDATE, so two
    -- simultaneous booking attempts serialize instead of both succeeding.
    seats_booked INTEGER NOT NULL DEFAULT 0 CHECK (seats_booked >= 0),
    image_url VARCHAR(500),
    status event_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    CHECK (end_datetime > start_datetime),
    CHECK (seats_booked <= max_seats)
);

CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    seats_booked INTEGER NOT NULL DEFAULT 1 CHECK (seats_booked > 0),
    status booking_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Helpful indexes
CREATE INDEX idx_events_organizer ON events(organizer_id);
CREATE INDEX idx_events_category ON events(category_id);
CREATE INDEX idx_events_venue ON events(venue_id);
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_event ON bookings(event_id);

-- Seed a couple of categories to start with
INSERT INTO categories (name, description) VALUES
    ('Music', 'Concerts and live music events'),
    ('Technology', 'Tech talks, workshops, hackathons'),
    ('Sports', 'Sporting events and tournaments'),
    ('Arts & Culture', 'Exhibitions, theatre, film');
