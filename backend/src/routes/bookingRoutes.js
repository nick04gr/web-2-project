const express = require('express');
const router = express.Router();
const { create, listMine, listForEvent, listAll, cancel } = require('../controllers/bookingController');
const { requireAuth, requireRole } = require('../middleware/auth');

// Every booking route requires being logged in — there's no guest access here.
router.post('/', requireAuth, create);
router.get('/me', requireAuth, listMine);
// Ownership (organizer-of-this-event, or admin) is checked in the controller.
router.get('/event/:eventId', requireAuth, listForEvent);
router.get('/', requireRole('administrator'), listAll);
// Ownership (own booking, or admin) is checked in the controller.
router.delete('/:id', requireAuth, cancel);

module.exports = router;
