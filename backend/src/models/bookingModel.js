const pool = require('../config/db');

const BookingModel = {
  // Atomically checks capacity + reserves seats + records the booking, all
  // inside one DB transaction. Returns the created booking row, or null if
  // the event is inactive, full, or doesn't exist.
  async create({ userId, eventId, seatsBooked }) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // This UPDATE *is* the atomic capacity check. Postgres locks this
      // event row for the duration of the statement, so if two booking
      // requests for the same event run at the same instant, the second
      // one simply waits for the first to commit, then re-evaluates the
      // WHERE clause against the already-updated seats_booked value. The
      // WHERE condition makes it physically impossible for seats_booked to
      // ever exceed max_seats, no matter how many requests race here.
      const eventResult = await client.query(
        `UPDATE events
         SET seats_booked = seats_booked + $1
         WHERE id = $2 AND status = 'active' AND seats_booked + $1 <= max_seats
         RETURNING id`,
        [seatsBooked, eventId]
      );

      if (eventResult.rowCount === 0) {
        await client.query('ROLLBACK');
        return null; // event full, inactive/cancelled/completed, or missing
      }

      const bookingResult = await client.query(
        `INSERT INTO bookings (user_id, event_id, seats_booked, status)
         VALUES ($1, $2, $3, 'active')
         RETURNING id, user_id, event_id, seats_booked, status, created_at`,
        [userId, eventId, seatsBooked]
      );

      await client.query('COMMIT');
      return bookingResult.rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT b.id, b.user_id, b.event_id, b.seats_booked, b.status, b.created_at,
              e.title AS event_title, e.organizer_id
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  // A user's own booking history.
  async findByUser(userId) {
    const result = await pool.query(
      `SELECT b.id, b.user_id, b.event_id, b.seats_booked, b.status, b.created_at,
              e.title AS event_title, e.start_datetime, e.end_datetime,
              e.status AS event_status
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [userId]
    );
    return result.rows;
  },

  // Bookings for one event, for its organizer (or an admin) to review.
  async findByEvent(eventId) {
    const result = await pool.query(
      `SELECT b.id, b.user_id, b.event_id, b.seats_booked, b.status, b.created_at,
              u.full_name AS user_name, u.email AS user_email
       FROM bookings b
       JOIN users u ON u.id = b.user_id
       WHERE b.event_id = $1
       ORDER BY b.created_at DESC`,
      [eventId]
    );
    return result.rows;
  },

  // Admin-only: every booking in the system.
  async findAll() {
    const result = await pool.query(
      `SELECT b.id, b.user_id, b.event_id, b.seats_booked, b.status, b.created_at,
              u.full_name AS user_name, u.email AS user_email,
              e.title AS event_title
       FROM bookings b
       JOIN users u ON u.id = b.user_id
       JOIN events e ON e.id = b.event_id
       ORDER BY b.created_at DESC`
    );
    return result.rows;
  },

  // Cancelling gives the seats back, so it also needs to be one atomic
  // transaction: mark the booking cancelled AND decrement the event's
  // seats_booked together, so the two can never drift out of sync.
  async cancel(id) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const bookingResult = await client.query(
        `UPDATE bookings SET status = 'cancelled'
         WHERE id = $1 AND status = 'active'
         RETURNING id, user_id, event_id, seats_booked, status, created_at`,
        [id]
      );

      if (bookingResult.rowCount === 0) {
        await client.query('ROLLBACK');
        return null; // already cancelled, or doesn't exist
      }

      const booking = bookingResult.rows[0];
      await client.query(
        `UPDATE events SET seats_booked = seats_booked - $1 WHERE id = $2`,
        [booking.seats_booked, booking.event_id]
      );

      await client.query('COMMIT');
      return booking;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },
};

module.exports = BookingModel;
