const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const commentRoutes = require('./routes/comments');

dotenv.config();

// Fail fast with a clear message if JWT_SECRET is missing
if (!process.env.JWT_SECRET) {
  console.error('Error: JWT_SECRET is not set in environment variables.');
  process.exit(1);
}

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Parse comma-separated allowed origins and strip any trailing slashes
// Example: CLIENT_URL=https://inkwell.vercel.app,http://localhost:5173
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header (health checks, curl, mobile apps)
      if (!origin) return callback(null, true);

      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      return callback(new Error(`Origin ${origin} is not allowed by CORS.`));
    },
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// Simple health-check route for local checks and Render health probes
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Blog API is running.' });
});

// Mount REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api', commentRoutes);

// Handle unknown API routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

// Centralized error handler so unexpected errors return clean JSON
app.use((err, req, res, _next) => {
  console.error('Server error:', err.message);

  // Friendly message for blocked CORS origins
  if (err.message && err.message.includes('not allowed by CORS')) {
    return res.status(403).json({ message: err.message });
  }

  // Friendly message when PostgreSQL is unreachable or missing tables
  if (err.code === 'ECONNREFUSED') {
    return res.status(503).json({
      message: 'Could not connect to PostgreSQL. Make sure the database server is running.',
    });
  }
  if (err.code === '42P01') {
    return res.status(500).json({
      message: 'Database tables are missing. Run "npm run db:init" in the backend folder.',
    });
  }

  return res.status(500).json({
    message: 'An unexpected server error occurred.',
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
