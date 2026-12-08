
require('dotenv').config();

const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const connectDB = require('./config/db');

const { protect } = require('./middleware/authMiddleware');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be set in .env (32+ characters). See .env.example');
  process.exit(1);
}

const app = express();

// View engine configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.disable('x-powered-by');

// Security configuration
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://cdn.jsdelivr.net'],
        styleSrc: [
          "'self'",
          'https://cdn.jsdelivr.net',
          'https://fonts.googleapis.com',
          "'unsafe-inline'"
        ],
        fontSrc: [
          "'self'",
          'https://fonts.gstatic.com',
          'https://cdn.jsdelivr.net'
        ],
        imgSrc: ["'self'", 'data:'],
        formAction: ["'self'"]
      }
    }
  })
);

// Middleware
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Global template variables
app.use((req, res, next) => {
  res.locals.path = req.path;
  res.locals.admin = null;
  res.locals.student = null;
  next();
});

// ======================================
// PUBLIC COURSE ROUTES
// ======================================
app.use('/', require('./routes/courseRoutes'));

// ======================================
// STUDENT AUTHENTICATION AND DASHBOARD
// ======================================
app.use('/student', require('./routes/studentRoutes'));

// ======================================
// ADMIN AUTHENTICATION
// ======================================
app.use('/admin', require('./routes/authRoutes'));

// ======================================
// PROTECTED ADMIN ROUTES
// ======================================
app.use('/admin', protect);

app.use('/admin/roadmaps', require('./routes/roadmapRoutes'));
app.use('/admin', require('./routes/adminRoutes'));

// ======================================
// ERROR HANDLING
// ======================================
app.use(notFound);
app.use(errorHandler);

// ======================================
// START SERVER
// ======================================
const PORT = process.env.PORT || 3000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`PathFinder running at http://localhost:${PORT}`);
    });
  })
  .catch(error => {
    console.error('Startup failed:', error.message);
    process.exit(1);
  });
