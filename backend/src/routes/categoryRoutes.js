const express = require('express');
const router = express.Router();
const { list, getOne, create, update, remove } = require('../controllers/categoryController');
const { requireRole } = require('../middleware/auth');

// Public reads — guests need these to browse/filter events.
router.get('/', list);
router.get('/:id', getOne);

// Admin-only writes.
router.post('/', requireRole('administrator'), create);
router.put('/:id', requireRole('administrator'), update);
router.delete('/:id', requireRole('administrator'), remove);

module.exports = router;
