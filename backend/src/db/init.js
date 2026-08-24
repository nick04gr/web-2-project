// Run with: npm run db:init
// Reads schema.sql and executes it against the configured database.
// Useful for first-time setup; re-running on an existing DB will error
// on duplicate types/tables, which is expected (drop the DB first if
// you want a clean re-init).
const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

async function init() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  try {
    await pool.query(sql);
    console.log('Database schema created successfully.');
  } catch (err) {
    console.error('Failed to initialize database:', err.message);
  } finally {
    await pool.end();
  }
}

init();
