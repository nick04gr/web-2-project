const { verifyToken } = require('../utils/jwt');

// Reads "Authorization: Bearer <token>", verifies it, and attaches
// req.user = { id, role, email }. If no/invalid token, req.user stays
// undefined — routes that require login use requireAuth below to enforce it.
// This lets the same route handler serve both guests and logged-in users
// where relevant (e.g. GET /events works for everyone).
function attachUserIfPresent(req, res, next) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.split(' ')[1];
    try {
      req.user = verifyToken(token);
    } catch (err) {
      // invalid/expired token: treat as not logged in rather than erroring,
      // so public routes still work.
    }
  }
  next();
}

// Use on routes that require a logged-in user of any role.
function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  next();
}

// Use on routes that require one of specific roles, e.g. requireRole('administrator')
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission to perform this action.' });
    }
    next();
  };
}

module.exports = { attachUserIfPresent, requireAuth, requireRole };
