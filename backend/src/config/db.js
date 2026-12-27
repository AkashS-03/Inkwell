const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

// Prefer DATABASE_URL in production (e.g. Neon / Render PostgreSQL).
// Fall back to individual DB_* variables for local development.
const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      // Managed Postgres hosts like Neon require SSL connections
      ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
    }
  : {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'blog_platform',
    };

const pool = new Pool(poolConfig);

// Log unexpected errors on idle clients instead of crashing silently
pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

module.exports = pool;
