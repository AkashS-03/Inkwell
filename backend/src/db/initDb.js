const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

// Reads schema.sql and executes it against the configured PostgreSQL database
async function initDatabase() {
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf-8');

    await pool.query(schemaSql);
    console.log('Database tables initialized successfully.');
  } catch (err) {
    console.error('Failed to initialize database:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

initDatabase();

