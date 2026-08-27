const pool = require('../config/db');

const CategoryModel = {
  async findAll() {
    const result = await pool.query(
      `SELECT id, name, description FROM categories ORDER BY name`
    );
    return result.rows;
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT id, name, description FROM categories WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  },

  async create({ name, description }) {
    const result = await pool.query(
      `INSERT INTO categories (name, description)
       VALUES ($1, $2)
       RETURNING id, name, description`,
      [name, description || null]
    );
    return result.rows[0];
  },

  // Partial update: any field left undefined keeps its current DB value.
  async update(id, { name, description }) {
    const result = await pool.query(
      `UPDATE categories
       SET name = COALESCE($1, name),
           description = COALESCE($2, description)
       WHERE id = $3
       RETURNING id, name, description`,
      [name, description, id]
    );
    return result.rows[0];
  },

  async delete(id) {
    await pool.query(`DELETE FROM categories WHERE id = $1`, [id]);
  },
};

module.exports = CategoryModel;
