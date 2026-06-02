require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const db = require('./src/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// CORS configuration
app.use(cors());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting for feedback submission
const feedbackLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 3600000, // 1 hour
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 5, // 5 requests per hour
  message: { error: 'Too many feedback submissions. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Serve static files
// In production, serve the built React app
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'dist')));
} else {
  // In development, the Vite dev server handles the frontend
  app.use(express.static(path.join(__dirname, 'public')));
}

// Middleware to check admin password
const checkAdminAuth = (req, res, next) => {
  const password = req.headers['x-admin-password'] || req.query.password;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword) {
    return res.status(500).json({ error: 'Admin password not configured' });
  }

  if (password !== adminPassword) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  next();
};

// ============================================
// API Routes
// ============================================

/**
 * Health check endpoint
 */
app.get('/api/health', async (req, res) => {
  try {
    const dbHealth = await db.healthCheck();
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: dbHealth
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

/**
 * Submit feedback (public endpoint with rate limiting)
 */
app.post('/api/feedback', feedbackLimiter, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    // Validation
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    if (comment && comment.length > 500) {
      return res.status(400).json({ error: 'Comment must be 500 characters or less' });
    }

    // Prepare feedback data
    const feedbackData = {
      rating: parseInt(rating),
      comment: comment ? comment.trim() : '',
      userAgent: req.headers['user-agent'],
      submittedFrom: req.headers['x-submitted-from'] || 'web'
    };

    // Submit to database
    const result = await db.submitFeedback(feedbackData);

    res.status(201).json({
      success: true,
      message: 'Thank you for your feedback!',
      id: result.id
    });
  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({
      error: 'Failed to submit feedback. Please try again.'
    });
  }
});

/**
 * Get all feedback (admin only)
 */
app.get('/api/feedback', checkAdminAuth, async (req, res) => {
  try {
    const sessionId = req.query.sessionId;
    const feedback = await db.getAllFeedback(sessionId);

    res.json({
      success: true,
      count: feedback.length,
      data: feedback
    });
  } catch (error) {
    console.error('Error retrieving feedback:', error);
    res.status(500).json({
      error: 'Failed to retrieve feedback'
    });
  }
});

/**
 * Get feedback statistics (admin only)
 */
app.get('/api/feedback/stats', checkAdminAuth, async (req, res) => {
  try {
    const sessionId = req.query.sessionId;
    const stats = await db.getStatistics(sessionId);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error retrieving statistics:', error);
    res.status(500).json({
      error: 'Failed to retrieve statistics'
    });
  }
});

/**
 * Export feedback as CSV (admin only)
 */
app.get('/api/feedback/export/csv', checkAdminAuth, async (req, res) => {
  try {
    const sessionId = req.query.sessionId;
    const feedback = await db.getAllFeedback(sessionId);

    // Generate CSV
    const csvHeader = 'Timestamp,Rating,Comment\n';
    const csvRows = feedback.map(item => {
      const timestamp = new Date(item.timestamp).toISOString();
      const rating = item.rating;
      const comment = `"${(item.comment || '').replace(/"/g, '""')}"`;
      return `${timestamp},${rating},${comment}`;
    }).join('\n');

    const csv = csvHeader + csvRows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="feedback-${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    console.error('Error exporting CSV:', error);
    res.status(500).json({
      error: 'Failed to export feedback'
    });
  }
});

/**
 * Export feedback as JSON (admin only)
 */
app.get('/api/feedback/export/json', checkAdminAuth, async (req, res) => {
  try {
    const sessionId = req.query.sessionId;
    const feedback = await db.getAllFeedback(sessionId);

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="feedback-${Date.now()}.json"`);
    res.json({
      exportDate: new Date().toISOString(),
      sessionId: sessionId || process.env.SESSION_ID,
      count: feedback.length,
      feedback: feedback
    });
  } catch (error) {
    console.error('Error exporting JSON:', error);
    res.status(500).json({
      error: 'Failed to export feedback'
    });
  }
});

// ============================================
// Serve Frontend Pages
// ============================================

// Serve React app for all non-API routes
app.get('*', (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  } else {
    // In development, redirect to Vite dev server
    res.redirect('http://localhost:5173' + req.path);
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ============================================
// Start Server
// ============================================

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════╗
║   Bob Workshop Feedback App                ║
║   Server running on port ${PORT}            ║
╚════════════════════════════════════════════╝

📝 Public Form:    http://localhost:${PORT}
🔐 Admin Dashboard: http://localhost:${PORT}/admin
🏥 Health Check:    http://localhost:${PORT}/api/health

Environment: ${process.env.NODE_ENV || 'development'}
Session ID: ${process.env.SESSION_ID || 'bob-workshop-ipower-2026'}
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  process.exit(0);
});

// Made with Bob
