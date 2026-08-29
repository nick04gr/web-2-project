const pool = require('../config/db');

// Joins in category/venue names for display. seats_remaining comes from
// events.seats_booked — a running counter kept in sync by the booking flow
// (see schema.sql), not a live SUM over bookings — because that counter is
// also what makes the booking capacity check atomic (Step 7).
const BASE_SELECT = `
  SELECT
    e.id, e.organizer_id, e.category_id, e.venue_id,
    e.title, e.short_description, e.description,
    e.start_datetime, e.end_datetime, e.max_seats, e.seats_booked,
    (e.max_seats - e.seats_booked) AS seats_remaining,
    e.image_url, e.status, e.created_at,
    c.name AS category_name,
    v.name AS venue_name, v.city AS venue_city,
    u.full_name AS organizer_name, u.email AS organizer_email
  FROM events e
  LEFT JOIN categories c ON c.id = e.category_id
  LEFT JOIN venues v ON v.id = e.venue_id
  LEFT JOIN users u ON u.id = e.organizer_id
`;

const EventModel = {
  async findAll(filters = {}) {
    const { keyword, categoryId, venueId, dateFrom, dateTo, availableOnly, status, organizerId } = filters;

    // Always-true base condition so the WHERE clause is never empty --
    // otherwise "status: all" with no other filters (e.g. the admin
    // dashboard's plain event list) leaves conditions.length === 0 and
    // produces invalid SQL ("WHERE  ORDER BY ...").
    const conditions = ['1=1'];
    const params = [];

    // Default to 'active' events for general browsing so guests don't see
    // cancelled/completed events unless a status is explicitly requested.
    // status=all skips the filter entirely -- used by an organizer's/admin's
    // dashboard, which needs to see events in every status, not just active.
    if (status !== 'all') {
      conditions.push(`e.status = $${params.length + 1}`);
      params.push(status || 'active');
    }

    if (keyword) {
      conditions.push(
        `(e.title ILIKE $${params.length + 1} OR e.short_description ILIKE $${params.length + 1} OR e.description ILIKE $${params.length + 1})`
      );
      params.push(`%${keyword}%`);
    }
    if (categoryId) {
      conditions.push(`e.category_id = $${params.length + 1}`);
      params.push(categoryId);
    }
    if (venueId) {
      conditions.push(`e.venue_id = $${params.length + 1}`);
      params.push(venueId);
    }
    if (dateFrom) {
      conditions.push(`e.start_datetime >= $${params.length + 1}`);
      params.push(dateFrom);
    }
    if (dateTo) {
      conditions.push(`e.start_datetime <= $${params.length + 1}`);
      params.push(dateTo);
    }
    if (organizerId) {
      conditions.push(`e.organizer_id = $${params.length + 1}`);
      params.push(organizerId);
    }

    if (availableOnly) {
      conditions.push(`e.max_seats - e.seats_booked > 0`);
    }

    const sql = `${BASE_SELECT} WHERE ${conditions.join(' AND ')} ORDER BY e.start_datetime ASC`;

    const result = await pool.query(sql, params);
    return result.rows;
  },

  async findById(id) {
    const sql = `${BASE_SELECT} WHERE e.id = $1`;
    const result = await pool.query(sql, [id]);
    return result.rows[0];
  },

  async create({
    organizerId, categoryId, venueId, title, shortDescription, description,
    startDatetime, endDatetime, maxSeats, imageUrl, status,
  }) {
    const result = await pool.query(
      `INSERT INTO events
         (organizer_id, category_id, venue_id, title, short_description,
          description, start_datetime, end_datetime, max_seats, image_url, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING id`,
      [
        organizerId, categoryId || null, venueId || null, title,
        shortDescription || null, description || null, startDatetime,
        endDatetime, maxSeats, imageUrl || null, status || 'active',
      ]
    );
    return this.findById(result.rows[0].id);
  },

  // Partial update: any field left undefined keeps its current DB value.
  async update(id, {
    categoryId, venueId, title, shortDescription, description,
    startDatetime, endDatetime, maxSeats, imageUrl, status,
  }) {
    await pool.query(
      `UPDATE events SET
         category_id = COALESCE($1, category_id),
         venue_id = COALESCE($2, venue_id),
         title = COALESCE($3, title),
         short_description = COALESCE($4, short_description),
         description = COALESCE($5, description),
         start_datetime = COALESCE($6, start_datetime),
         end_datetime = COALESCE($7, end_datetime),
         max_seats = COALESCE($8, max_seats),
         image_url = COALESCE($9, image_url),
         status = COALESCE($10, status)
       WHERE id = $11`,
      [categoryId, venueId, title, shortDescription, description, startDatetime, endDatetime, maxSeats, imageUrl, status, id]
    );
    return this.findById(id);
  },

  async delete(id) {
    await pool.query(`DELETE FROM events WHERE id = $1`, [id]);
  },
};

module.exports = EventModel;
