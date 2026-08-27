const VenueModel = require('../models/venueModel');

function isValidCapacity(capacity) {
  return capacity === undefined || (Number.isInteger(capacity) && capacity > 0);
}

// Public: guests/users/organizers all need this list to browse/filter events.
async function list(req, res) {
  try {
    const venues = await VenueModel.findAll();
    res.json({ venues });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch venues.' });
  }
}

async function getOne(req, res) {
  try {
    const venue = await VenueModel.findById(req.params.id);
    if (!venue) return res.status(404).json({ error: 'Venue not found.' });
    res.json({ venue });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch venue.' });
  }
}

// Admin-only from here down.
async function create(req, res) {
  try {
    const { name, address, city, capacity } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'name is required.' });
    }
    if (!isValidCapacity(capacity)) {
      return res.status(400).json({ error: 'capacity must be a positive integer.' });
    }
    const venue = await VenueModel.create({ name, address, city, capacity });
    res.status(201).json({ venue });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create venue.' });
  }
}

async function update(req, res) {
  try {
    const existing = await VenueModel.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Venue not found.' });

    const { name, address, city, capacity } = req.body;
    if (!isValidCapacity(capacity)) {
      return res.status(400).json({ error: 'capacity must be a positive integer.' });
    }
    const venue = await VenueModel.update(req.params.id, { name, address, city, capacity });
    res.json({ venue });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update venue.' });
  }
}

async function remove(req, res) {
  try {
    const existing = await VenueModel.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Venue not found.' });

    await VenueModel.delete(req.params.id);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete venue.' });
  }
}

module.exports = { list, getOne, create, update, remove };
