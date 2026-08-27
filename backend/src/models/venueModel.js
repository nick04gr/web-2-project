const pool = require('../config/db');

const VenueModel = {
  async findAll() {
    const result = await pool.query(
      `SELECT id, name, address, city, capacity, created_at
       FROM venues ORDER BY name`
    );
    return result.rows;
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT id, name, address, city, capacity, created_at
       FROM venues WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  },

  async create({ name, address, city, capacity }) {
    const result = await pool.query(
      `INSERT INTO venues (name, address, city, capacity)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, address, city, capacity, created_at`,
      [name, address || null, city || null, capacity ?? null]
    );
    return result.rows[0];
  },

  // Partial update: any field left undefined keeps its current DB value.
  async update(id, { name, address, city, capacity }) {
    const result = await pool.query(
      `UPDATE venues
       SET name = COALESCE($1, name),
           address = COALESCE($2, address),
           city = COALESCE($3, city),
           capacity = COALESCE($4, capacity)
       WHERE id = $5
       RETURNING id, name, address, city, capacity, created_at`,
      [name, address, city, capacity, id]
    );
    return result.rows[0];
  },

  async delete(id) {
    await pool.query(`DELETE FROM venues WHERE id = $1`, [id]);
  },
};

module.exports = VenueModel;
