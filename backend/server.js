require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// --- Route imports ---
const authRoutes = require('./routes/auth');
const admissionsRoutes = require('./routes/admissions');
const contactRoutes = require('./routes/contact');
const announcementsRoutes = require('./routes/announcements');
const cmsRoutes = require('./routes/cms');

const app = express();
const PORT = process.env.PORT || 5000;

// ======================
// Middleware
// ======================

// Security headers
app.use(helmet());

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
});
app.use(limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ======================
// Routes
// ======================

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'B.B.S. Public Inter College API is running.',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/admissions', admissionsRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/announcements', announcementsRoutes);
app.use('/api/cms', cmsRoutes);

// ======================
// 404 Handler
// ======================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// ======================
// Global Error Handler
// ======================
app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err.stack || err.message);

  res.status(err.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === 'production'
        ? 'Internal server error.'
        : err.message || 'Internal server error.',
  });
});

// ======================
// Start Server
// ======================
app.listen(PORT, () => {
  console.log(`
  =============================================
   B.B.S. Public Inter College - Backend API
   Barna, Pratapgarh (U.P.) - 230201
  =============================================
   Server running on port ${PORT}
   Health: http://localhost:${PORT}/api/health
  =============================================
  `);
});

module.exports = app;
