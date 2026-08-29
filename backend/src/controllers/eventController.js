const EventModel = require('../models/eventModel');

function parseIntOrUndefined(v) {
  if (v === undefined || v === null || v === '') return undefined;
  const n = Number(v);
  return Number.isInteger(n) ? n : undefined;
}

// For the `status` an event's row can actually hold (create/update body).
function isValidStatus(status) {
  return status === undefined || ['active', 'cancelled', 'completed'].includes(status);
}

// For the `?status=` query filter on list() -- also accepts "all", which
// means "don't filter by status" (used by organizer/admin dashboards).
// Not valid as a value to set on an event itself, hence the separate check.
function isValidStatusFilter(status) {
  return status === undefined || status === 'all' || isValidStatus(status);
}

function isValidMaxSeats(maxSeats) {
  return maxSeats === undefined || (Number.isInteger(maxSeats) && maxSeats > 0);
}

// Public: guests, users, organizers, and admins all browse the same way.
async function list(req, res) {
  try {
    const { keyword, categoryId, venueId, dateFrom, dateTo, availableOnly, status, organizerId } = req.query;

    if (!isValidStatusFilter(status)) {
      return res.status(400).json({ error: 'Invalid status filter.' });
    }

    const events = await EventModel.findAll({
      keyword,
      categoryId: parseIntOrUndefined(categoryId),
      venueId: parseIntOrUndefined(venueId),
      dateFrom,
      dateTo,
      availableOnly: availableOnly === 'true',
      status,
      organizerId: parseIntOrUndefined(organizerId),
    });
    res.json({ events });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch events.' });
  }
}

async function getOne(req, res) {
  try {
    const event = await EventModel.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found.' });
    res.json({ event });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch event.' });
  }
}

// Organizer or admin only (enforced by requireRole in the route).
async function create(req, res) {
  try {
    const {
      categoryId, venueId, title, shortDescription, description,
      startDatetime, endDatetime, maxSeats, imageUrl, status,
    } = req.body;

    if (!title || !startDatetime || !endDatetime || !maxSeats) {
      return res.status(400).json({ error: 'title, startDatetime, endDatetime, and maxSeats are required.' });
    }
    if (new Date(endDatetime) <= new Date(startDatetime)) {
      return res.status(400).json({ error: 'endDatetime must be after startDatetime.' });
    }
    if (!isValidMaxSeats(maxSeats)) {
      return res.status(400).json({ error: 'maxSeats must be a positive integer.' });
    }
    if (!isValidStatus(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }

    // The creator becomes the event's organizer, whether an organizer or
    // an admin account created it.
    const event = await EventModel.create({
      organizerId: req.user.id,
      categoryId, venueId, title, shortDescription, description,
      startDatetime, endDatetime, maxSeats, imageUrl, status,
    });
    res.status(201).json({ event });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create event.' });
  }
}

// Ownership check happens here (not in a route middleware) because it
// depends on data — who owns this specific row — not just the caller's role.
async function update(req, res) {
  try {
    const existing = await EventModel.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Event not found.' });

    const isOwner = existing.organizer_id === req.user.id;
    const isAdmin = req.user.role === 'administrator';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'You can only edit your own events.' });
    }

    const {
      categoryId, venueId, title, shortDescription, description,
      startDatetime, endDatetime, maxSeats, imageUrl, status,
    } = req.body;

    if (!isValidMaxSeats(maxSeats)) {
      return res.status(400).json({ error: 'maxSeats must be a positive integer.' });
    }
    // The DB has a CHECK (seats_booked <= max_seats) as a last line of
    // defense, but catching it here first gives a clean 400 instead of a
    // raw constraint-violation 500.
    if (maxSeats !== undefined && maxSeats < existing.seats_booked) {
      return res.status(400).json({
        error: `maxSeats cannot be less than seats already booked (${existing.seats_booked}).`,
      });
    }
    if (!isValidStatus(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }
    if (startDatetime && endDatetime && new Date(endDatetime) <= new Date(startDatetime)) {
      return res.status(400).json({ error: 'endDatetime must be after startDatetime.' });
    }

    const event = await EventModel.update(req.params.id, {
      categoryId, venueId, title, shortDescription, description,
      startDatetime, endDatetime, maxSeats, imageUrl, status,
    });
    res.json({ event });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update event.' });
  }
}

async function remove(req, res) {
  try {
    const existing = await EventModel.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Event not found.' });

    const isOwner = existing.organizer_id === req.user.id;
    const isAdmin = req.user.role === 'administrator';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'You can only delete your own events.' });
    }

    await EventModel.delete(req.params.id);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete event.' });
  }
}

module.exports = { list, getOne, create, update, remove };
