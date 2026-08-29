const BookingModel = require('../models/bookingModel');
const EventModel = require('../models/eventModel');

function isValidSeats(seatsBooked) {
  return seatsBooked === undefined || (Number.isInteger(seatsBooked) && seatsBooked > 0);
}

// Any authenticated user — registered_user, organizer, or admin — can book.
async function create(req, res) {
  try {
    const { eventId, seatsBooked } = req.body;
    if (!eventId) {
      return res.status(400).json({ error: 'eventId is required.' });
    }
    if (!isValidSeats(seatsBooked)) {
      return res.status(400).json({ error: 'seatsBooked must be a positive integer.' });
    }

    const event = await EventModel.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    // The real capacity/active-status enforcement happens atomically inside
    // BookingModel.create (a locked UPDATE on events.seats_booked) — that is
    // the actual safety boundary, not anything checked here beforehand.
    const booking = await BookingModel.create({
      userId: req.user.id,
      eventId,
      seatsBooked: seatsBooked || 1,
    });

    if (!booking) {
      return res.status(409).json({ error: 'Unable to book: this event may be full, cancelled, or completed.' });
    }

    res.status(201).json({ booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create booking.' });
  }
}

// The logged-in user's own booking history.
async function listMine(req, res) {
  try {
    const bookings = await BookingModel.findByUser(req.user.id);
    res.json({ bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch bookings.' });
  }
}

// Organizer viewing bookings on their own event, or admin viewing any event's bookings.
async function listForEvent(req, res) {
  try {
    const event = await EventModel.findById(req.params.eventId);
    if (!event) return res.status(404).json({ error: 'Event not found.' });

    const isOwner = event.organizer_id === req.user.id;
    const isAdmin = req.user.role === 'administrator';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'You can only view bookings for your own events.' });
    }

    const bookings = await BookingModel.findByEvent(req.params.eventId);
    res.json({ bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch bookings.' });
  }
}

// Admin-only: every booking in the system.
async function listAll(req, res) {
  try {
    const bookings = await BookingModel.findAll();
    res.json({ bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch bookings.' });
  }
}

// User cancels their own booking, or admin cancels any booking.
async function cancel(req, res) {
  try {
    const existing = await BookingModel.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Booking not found.' });

    const isOwner = existing.user_id === req.user.id;
    const isAdmin = req.user.role === 'administrator';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'You can only cancel your own bookings.' });
    }

    const cancelled = await BookingModel.cancel(req.params.id);
    if (!cancelled) {
      return res.status(400).json({ error: 'Booking is already cancelled.' });
    }

    res.json({ booking: cancelled });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to cancel booking.' });
  }
}

module.exports = { create, listMine, listForEvent, listAll, cancel };
