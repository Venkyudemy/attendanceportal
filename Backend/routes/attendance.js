const express = require('express');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const { verifyToken, requireAdminOrManager, requireOwnershipOrAdmin } = require('../middleware/auth');
const { 
  validateAttendanceData, 
  getStartOfDay, 
  getEndOfDay, 
  getCurrentWeekRange, 
  getCurrentMonthRange,
  isToday
} = require('../utils/validation');

const router = express.Router();

// Clock In
router.post('/clock-in', verifyToken, async (req, res) => {
  try {
    const { latitude, longitude, notes } = req.body;
    const userId = req.user._id;
    const today = getStartOfDay();
    
    // Check if user already clocked in today
    const existingAttendance = await Attendance.findOne({ 
      userId, 
      date: today 
    });
    
    if (existingAttendance) {
      return res.status(400).json({ 
        message: 'You have already clocked in today',
        attendance: existingAttendance
      });
    }
    
    // Create new attendance record
    const attendance = new Attendance({
      userId,
      date: today,
      clockIn: new Date(),
      location: latitude && longitude ? { latitude, longitude } : undefined,
      notes: notes || ''
    });
    
    // Determine if late based on user's work schedule
    const user = await User.findById(userId);
    if (user.workSchedule && user.workSchedule.startTime) {
      const [hours, minutes] = user.workSchedule.startTime.split(':');
      const scheduledStart = new Date();
      scheduledStart.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      
      if (attendance.clockIn > scheduledStart) {
        attendance.status = 'late';
      }
    }
    
    await attendance.save();
    
    res.status(201).json({
      message: 'Clocked in successfully',
      attendance
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error clocking in', 
      error: error.message 
    });
  }
});

// Clock Out
router.post('/clock-out', verifyToken, async (req, res) => {
  try {
    const { latitude, longitude, notes } = req.body;
    const userId = req.user._id;
    const today = getStartOfDay();
    
    // Find today's attendance record
    const attendance = await Attendance.findOne({ 
      userId, 
      date: today 
    });
    
    if (!attendance) {
      return res.status(400).json({ 
        message: 'No clock-in record found for today' 
      });
    }
    
    if (attendance.clockOut) {
      return res.status(400).json({ 
        message: 'You have already clocked out today',
        attendance
      });
    }
    
    // Update attendance record
    attendance.clockOut = new Date();
    if (latitude && longitude) {
      attendance.location = { latitude, longitude };
    }
    if (notes) {
      attendance.notes = notes;
    }
    
    await attendance.save();
    
    res.json({
      message: 'Clocked out successfully',
      attendance
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error clocking out', 
      error: error.message 
    });
  }
});

// Get today's attendance status
router.get('/today', verifyToken, async (req, res) => {
  try {
    const userId = req.user._id;
    const today = getStartOfDay();
    
    const attendance = await Attendance.findOne({ 
      userId, 
      date: today 
    });
    
    res.json({
      attendance,
      hasClockIn: !!attendance,
      hasClockOut: !!(attendance && attendance.clockOut)
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching today\'s attendance', 
      error: error.message 
    });
  }
});

// Get user's attendance history
router.get('/history/:userId?', verifyToken, requireOwnershipOrAdmin, async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    const { 
      page = 1, 
      limit = 10, 
      startDate, 
      endDate, 
      status 
    } = req.query;
    
    // Build query
    const query = { userId };
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = getEndOfDay(new Date(endDate));
    }
    
    if (status) {
      query.status = status;
    }
    
    // Execute query with pagination
    const attendance = await Attendance.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('userId', 'name employeeId');
    
    const total = await Attendance.countDocuments(query);
    
    res.json({
      attendance,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching attendance history', 
      error: error.message 
    });
  }
});

// Get attendance summary
router.get('/summary/:userId?', verifyToken, requireOwnershipOrAdmin, async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;
    const { period = 'month' } = req.query;
    
    let dateRange;
    if (period === 'week') {
      dateRange = getCurrentWeekRange();
    } else {
      dateRange = getCurrentMonthRange();
    }
    
    const attendance = await Attendance.find({
      userId,
      date: { $gte: dateRange.start, $lte: dateRange.end }
    });
    
    const summary = {
      totalDays: attendance.length,
      presentDays: attendance.filter(a => a.status === 'present').length,
      lateDays: attendance.filter(a => a.status === 'late').length,
      absentDays: attendance.filter(a => a.status === 'absent').length,
      halfDays: attendance.filter(a => a.status === 'half-day').length,
      totalWorkingHours: attendance.reduce((sum, a) => sum + (a.workingHours || 0), 0),
      averageWorkingHours: 0,
      period: period.charAt(0).toUpperCase() + period.slice(1)
    };
    
    summary.averageWorkingHours = summary.totalDays > 0 
      ? Math.round((summary.totalWorkingHours / summary.totalDays) * 100) / 100 
      : 0;
    
    res.json(summary);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching attendance summary', 
      error: error.message 
    });
  }
});

// Manual attendance entry (Admin/Manager only)
router.post('/manual-entry', verifyToken, requireAdminOrManager, async (req, res) => {
  try {
    const { userId, date, clockIn, clockOut, status, notes } = req.body;
    
    // Validate input
    const validationErrors = validateAttendanceData({ userId, clockIn, clockOut });
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: validationErrors 
      });
    }
    
    // Check if attendance already exists for this date
    const existingAttendance = await Attendance.findOne({ 
      userId, 
      date: getStartOfDay(new Date(date))
    });
    
    if (existingAttendance) {
      return res.status(400).json({ 
        message: 'Attendance record already exists for this date' 
      });
    }
    
    // Create manual attendance entry
    const attendance = new Attendance({
      userId,
      date: getStartOfDay(new Date(date)),
      clockIn: new Date(clockIn),
      clockOut: clockOut ? new Date(clockOut) : null,
      status: status || 'present',
      notes: notes || '',
      isManualEntry: true,
      approvedBy: req.user._id
    });
    
    await attendance.save();
    await attendance.populate('userId', 'name employeeId');
    
    res.status(201).json({
      message: 'Manual attendance entry created successfully',
      attendance
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error creating manual attendance entry', 
      error: error.message 
    });
  }
});

// Update attendance record (Admin/Manager only)
router.put('/:attendanceId', verifyToken, requireAdminOrManager, async (req, res) => {
  try {
    const { attendanceId } = req.params;
    const { clockIn, clockOut, status, notes } = req.body;
    
    const attendance = await Attendance.findById(attendanceId);
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }
    
    // Update fields
    if (clockIn) attendance.clockIn = new Date(clockIn);
    if (clockOut) attendance.clockOut = new Date(clockOut);
    if (status) attendance.status = status;
    if (notes !== undefined) attendance.notes = notes;
    
    attendance.approvedBy = req.user._id;
    
    await attendance.save();
    await attendance.populate('userId', 'name employeeId');
    
    res.json({
      message: 'Attendance record updated successfully',
      attendance
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error updating attendance record', 
      error: error.message 
    });
  }
});

// Delete attendance record (Admin only)
router.delete('/:attendanceId', verifyToken, requireAdminOrManager, async (req, res) => {
  try {
    const { attendanceId } = req.params;
    
    const attendance = await Attendance.findByIdAndDelete(attendanceId);
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }
    
    res.json({ message: 'Attendance record deleted successfully' });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error deleting attendance record', 
      error: error.message 
    });
  }
});

module.exports = router;