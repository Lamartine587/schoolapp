const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const errorHandler = require('./middleware/error');
require('dotenv').config();

// Route files
const auth = require('./routes/auth');
const users = require('./routes/users');
const subjects = require('./routes/subjects');
const quizzes = require('./routes/quizzes');
const progress = require('./routes/progress');
const profile = require('./routes/profile');
const teacher = require('./routes/teacher');
const parent = require('./routes/parent');
const assignments = require('./routes/assignments');
const studyMaterials = require('./routes/study-materials');
const notifications = require('./routes/notifications');
const emailVerification = require('./routes/emailVerification'); // Add this

const app = express();

// Body parser - MOVE THIS TO TOP and fix duplicate
app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ extended: true, limit: '500mb' }));

// CORS configuration - UPDATE THIS
app.use(cors({
  origin: ['http://localhost:3001', 'http://127.0.0.1:3000'],
  credentials: true
}));

// Security middleware
app.use(helmet());
app.use(mongoSanitize());
app.use(xss());
app.use(hpp());

// Rate limiting
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 mins
  max: 1000, // Increased for development
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later.'
  }
});
app.use(limiter);

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
  next();
});

// Test route
app.get('/api/v1/test', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running and accessible',
    timestamp: new Date().toISOString()
  });
});

// Health check
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// Debug route
app.get('/api/v1/debug/routes', (req, res) => {
  const routes = [
    'GET /api/v1/health',
    'GET /api/v1/debug/routes',
    'POST /api/v1/auth/register',
    'POST /api/v1/auth/login', 
    'POST /api/v1/auth/verify-email', // Added
    'POST /api/v1/auth/resend-verification', // Added
    'GET /api/v1/auth/me',
    'POST /api/v1/auth/forgotpassword',
    'PUT /api/v1/auth/resetpassword/:resettoken',
    'PUT /api/v1/auth/updatedetails',
    'PUT /api/v1/auth/updatepassword',
    'GET /api/v1/auth/logout',
    'GET /api/v1/profile/me',
    'PUT /api/v1/profile/update',
    'GET /api/v1/profile/leaderboard',
    'GET /api/v1/profile/stats',
    'GET /api/v1/progress',
    'POST /api/v1/progress',
    'PUT /api/v1/progress/:id',
    'GET /api/v1/progress/student/:studentId',
    'GET /api/v1/quizzes',
    'POST /api/v1/quizzes',
    'GET /api/v1/quizzes/:id',
    'PUT /api/v1/quizzes/:id',
    'DELETE /api/v1/quizzes/:id',
    'POST /api/v1/quizzes/:id/submit',
    'GET /api/v1/quizzes/subject/:subjectId',
    'GET /api/v1/quizzes/grade/:grade',
    'GET /api/v1/quizzes/search',
    'GET /api/v1/subjects',
    'POST /api/v1/subjects',
    'GET /api/v1/subjects/:id',
    'PUT /api/v1/subjects/:id',
    'DELETE /api/v1/subjects/:id',
    'GET /api/v1/subjects/grade/:grade',
    'GET /api/v1/users',
    'POST /api/v1/users',
    'GET /api/v1/users/:id',
    'PUT /api/v1/users/:id',
    'DELETE /api/v1/users/:id',
    'GET /api/v1/users/:id/progress',
    'GET /api/v1/teacher/dashboard',
    'GET /api/v1/teacher/students',
    'GET /api/v1/teacher/students/:studentId/progress',
    'POST /api/v1/teacher/assignments',
    'PUT /api/v1/teacher/assignments/:assignmentId/submissions/:submissionId/grade',
    'POST /api/v1/teacher/study-materials',
    'GET /api/v1/teacher/analytics/class',
    'GET /api/v1/parent/dashboard',
    'GET /api/v1/parent/upcoming-assignments', // Added
    'GET /api/v1/parent/recent-progress', // Added
    'GET /api/v1/parent/concerns', // Added
    'POST /api/v1/parent/link-student',
    'POST /api/v1/parent/verify-link',
    'GET /api/v1/parent/children/:childId/progress',
    'GET /api/v1/parent/children/:childId/concerns',
    'POST /api/v1/parent/contact-teacher',
    'GET /api/v1/assignments',
    'GET /api/v1/assignments?teacher=true', // Added
    'GET /api/v1/assignments/:id',
    'POST /api/v1/assignments/:id/submit',
    'GET /api/v1/study-materials',
    'GET /api/v1/study-materials/search',
    'GET /api/v1/study-materials/:id/download',
    'GET /api/v1/notifications',
    'GET /api/v1/notifications/stats',
    'GET /api/v1/notifications/:id',
    'PUT /api/v1/notifications/preferences',
    'PUT /api/v1/notifications/:id/read',
    'PUT /api/v1/notifications/read-all',
    'PUT /api/v1/notifications/:id/acknowledge',
    'DELETE /api/v1/notifications/:id',
    'DELETE /api/v1/notifications/clear-read',
    'POST /api/v1/notifications'
  ];
  
  res.status(200).json({
    success: true,
    message: 'Available API routes',
    count: routes.length,
    data: routes
  });
});

// Mount routers
app.use('/api/v1/auth', auth);
app.use('/api/v1/auth', emailVerification); // Add email verification routes
app.use('/api/v1/users', users);
app.use('/api/v1/subjects', subjects);
app.use('/api/v1/quizzes', quizzes);
app.use('/api/v1/progress', progress);
app.use('/api/v1/profile', profile);
app.use('/api/v1/teacher', teacher);
app.use('/api/v1/parent', parent);
app.use('/api/v1/assignments', assignments);
app.use('/api/v1/study-materials', studyMaterials);
app.use('/api/v1/notifications', notifications);

// Handle undefined routes
app.all('*', (req, res, next) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.originalUrl} not found`
  });
});

// Error handler middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect to database
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Connect to database and start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  });
});