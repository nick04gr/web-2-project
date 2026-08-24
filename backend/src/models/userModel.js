const pool = require('../config/db');

const UserModel = {
  async create({ fullName, email, passwordHash, role = 'registered_user' }) {
    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, email, role, created_at`,
      [fullName, email, passwordHash, role]
    );
    return result.rows[0];
  },

  async findByEmail(email) {
    const result = await pool.query(
      `SELECT * FROM users WHERE email = $1`,
      [email]
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT id, full_name, email, role, created_at FROM users WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  },

  async findAll() {
    const result = await pool.query(
      `SELECT id, full_name, email, role, created_at FROM users ORDER BY id`
    );
    return result.rows;
  },

  async updateRole(id, role) {
    const result = await pool.query(
      `UPDATE users SET role = $1 WHERE id = $2
       RETURNING id, full_name, email, role, created_at`,
      [role, id]
    );
    return result.rows[0];
  },

  async delete(id) {
    await pool.query(`DELETE FROM users WHERE id = $1`, [id]);
  },
};

module.exports = UserModel;
