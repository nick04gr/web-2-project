const express = require('express');
const router = express.Router();
const { list, getOne, create, update, remove } = require('../controllers/eventController');
const { requireAuth, requireRole } = require('../middleware/auth');

// Public reads — guests, users, organizers, and admins all browse the same way.
router.get('/', list);
router.get('/:id', getOne);

// Organizers and admins can create events. Update/delete only need requireAuth
// here — the actual owner-or-admin check happens in the controller, since it
// depends on the specific event's organizer_id, not just the caller's role.
router.post('/', requireRole('organizer', 'administrator'), create);
router.put('/:id', requireAuth, update);
router.delete('/:id', requireAuth, remove);

module.exports = router;
