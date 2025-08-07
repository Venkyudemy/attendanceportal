const mongoose = require('mongoose');

// Validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate phone number format
const isValidPhone = (phone) => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone);
};

// Validate time format (HH:MM)
const isValidTime = (time) => {
  const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(time);
};

// Validate ObjectId
const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// Validate date format
const isValidDate = (date) => {
  return date instanceof Date && !isNaN(date);
};

// Check if date is today
const isToday = (date) => {
  const today = new Date();
  const checkDate = new Date(date);
  return today.toDateString() === checkDate.toDateString();
};

// Get start and end of day
const getStartOfDay = (date = new Date()) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start;
};

const getEndOfDay = (date = new Date()) => {
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return end;
};

// Calculate working hours between two times
const calculateWorkingHours = (clockIn, clockOut) => {
  if (!clockIn || !clockOut) return 0;
  const diffMs = new Date(clockOut) - new Date(clockIn);
  return Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100;
};

// Format time to HH:MM
const formatTime = (date) => {
  return new Date(date).toLocaleTimeString('en-US', { 
    hour12: false, 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

// Get current week date range
const getCurrentWeekRange = () => {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust when day is Sunday
  
  const monday = new Date(today.setDate(diff));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  
  return {
    start: getStartOfDay(monday),
    end: getEndOfDay(sunday)
  };
};

// Get current month date range
const getCurrentMonthRange = () => {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  
  return {
    start: getStartOfDay(start),
    end: getEndOfDay(end)
  };
};

// Validate attendance data
const validateAttendanceData = (data) => {
  const errors = [];
  
  if (!data.userId || !isValidObjectId(data.userId)) {
    errors.push('Valid user ID is required');
  }
  
  if (!data.clockIn || !isValidDate(new Date(data.clockIn))) {
    errors.push('Valid clock in time is required');
  }
  
  if (data.clockOut && !isValidDate(new Date(data.clockOut))) {
    errors.push('Valid clock out time is required');
  }
  
  if (data.clockIn && data.clockOut && new Date(data.clockOut) <= new Date(data.clockIn)) {
    errors.push('Clock out time must be after clock in time');
  }
  
  return errors;
};

// Validate user registration data
const validateUserData = (data) => {
  const errors = [];
  
  if (!data.name || data.name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  }
  
  if (!data.email || !isValidEmail(data.email)) {
    errors.push('Valid email is required');
  }
  
  if (!data.password || data.password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }
  
  if (data.phone && !isValidPhone(data.phone)) {
    errors.push('Valid phone number is required');
  }
  
  return errors;
};

module.exports = {
  isValidEmail,
  isValidPhone,
  isValidTime,
  isValidObjectId,
  isValidDate,
  isToday,
  getStartOfDay,
  getEndOfDay,
  calculateWorkingHours,
  formatTime,
  getCurrentWeekRange,
  getCurrentMonthRange,
  validateAttendanceData,
  validateUserData
};