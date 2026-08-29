const UserModel = require('../models/userModel');

const VALID_ROLES = ['registered_user', 'organizer', 'administrator'];

// Admin-only: every registered account.
async function list(req, res) {
  try {
    const users = await UserModel.findAll();
    res.json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch users.' });
  }
}

// Admin-only: change a user's role. This is the intended way to create an
// administrator account (self-registration deliberately can't set that role
// — see authController.js), and also covers promoting/demoting organizers.
async function updateRole(req, res) {
  try {
    const { role } = req.body;
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ error: `role must be one of: ${VALID_ROLES.join(', ')}` });
    }

    const existing = await UserModel.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'User not found.' });

    const user = await UserModel.updateRole(req.params.id, role);
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update user role.' });
  }
}

// Admin-only: remove a user. Blocks deleting your own account so an admin
// can't accidentally lock themselves out.
async function remove(req, res) {
  try {
    const existing = await UserModel.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'User not found.' });

    if (Number(req.params.id) === req.user.id) {
      return res.status(400).json({ error: 'You cannot delete your own account.' });
    }

    await UserModel.delete(req.params.id);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete user.' });
  }
}

module.exports = { list, updateRole, remove };
