const express = require('express');
const router = express.Router();
const { list, updateRole, remove } = require('../controllers/userController');
const { requireRole } = require('../middleware/auth');

// Every route here is admin-only — no self-service user management beyond
// what /api/auth already covers (register/login/me).
router.get('/', requireRole('administrator'), list);
router.put('/:id/role', requireRole('administrator'), updateRole);
router.delete('/:id', requireRole('administrator'), remove);

module.exports = router;
