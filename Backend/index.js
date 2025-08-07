const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'; // Add this line

// Import routes
const authRoutes = require('./routes/auth');
const attendanceRoutes = require('./routes/attendance');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/user');

// Security middleware
app.use(helmet());
app.use(cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Logging middleware
app.use(morgan('combined'));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Attendance Portal Backend API is running',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      attendance: '/api/attendance',
      admin: '/api/admin',
      user: '/api/user'
    }
  });
});

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_portal';

// Start server regardless of MongoDB connection status
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Attendance Portal Backend API is ready');
  console.log('Available endpoints:');
  console.log('  GET  /                    - API info');
  console.log('  POST /api/auth/register   - Register user');
  console.log('  POST /api/auth/login      - Login user');
  console.log('  POST /api/attendance/clock-in  - Clock in');
  console.log('  POST /api/attendance/clock-out - Clock out');
  console.log('  GET  /api/admin/dashboard - Admin dashboard');
  console.log('  GET  /api/user/profile    - User profile');
});

// Try to connect to MongoDB but don't fail if unavailable
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log('✅ Connected to MongoDB');
  })
  .catch((err) => {
    console.warn('⚠️  MongoDB connection failed:', err.message);
    console.warn('⚠️  Server is running but database features will not work');
    console.warn('⚠️  Install and start MongoDB to enable full functionality');
  });