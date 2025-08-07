const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Department = require('../models/Department');
const Attendance = require('../models/Attendance');
const { verifyToken, requireAdmin, requireAdminOrManager } = require('../middleware/auth');
const { validateUserData, getStartOfDay, getEndOfDay } = require('../utils/validation');

const router = express.Router();

// ================ EMPLOYEE MANAGEMENT ================

// Get all employees
router.get('/employees', verifyToken, requireAdminOrManager, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      department, 
      status = 'active',
      search 
    } = req.query;
    
    // Build query
    const query = {};
    
    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'inactive') {
      query.isActive = false;
    }
    
    if (department) {
      query.department = department;
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } }
      ];
    }
    
    const employees = await User.find(query)
      .select('-password')
      .populate('department', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await User.countDocuments(query);
    
    res.json({
      employees,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching employees', 
      error: error.message 
    });
  }
});

// Get employee by ID
router.get('/employees/:id', verifyToken, requireAdminOrManager, async (req, res) => {
  try {
    const employee = await User.findById(req.params.id)
      .select('-password')
      .populate('department', 'name description');
    
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    
    res.json(employee);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching employee', 
      error: error.message 
    });
  }
});

// Create new employee
router.post('/employees', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { password, ...employeeData } = req.body;
    
    // Validate input
    const validationErrors = validateUserData({ ...employeeData, password });
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: validationErrors 
      });
    }
    
    // Check if email already exists
    const existingUser = await User.findOne({ email: employeeData.email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create employee
    const employee = new User({
      ...employeeData,
      password: hashedPassword
    });
    
    await employee.save();
    
    // Update department employees list if department is specified
    if (employee.department) {
      await Department.findByIdAndUpdate(
        employee.department,
        { $addToSet: { employees: employee._id } }
      );
    }
    
    // Return employee without password
    const employeeResponse = await User.findById(employee._id)
      .select('-password')
      .populate('department', 'name');
    
    res.status(201).json({
      message: 'Employee created successfully',
      employee: employeeResponse
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error creating employee', 
      error: error.message 
    });
  }
});

// Update employee
router.put('/employees/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { password, ...updateData } = req.body;
    const employeeId = req.params.id;
    
    const employee = await User.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    
    // Handle department change
    const oldDepartment = employee.department;
    const newDepartment = updateData.department;
    
    // Update password if provided
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }
    
    // Update employee
    const updatedEmployee = await User.findByIdAndUpdate(
      employeeId,
      updateData,
      { new: true }
    ).select('-password').populate('department', 'name');
    
    // Update department employees lists
    if (oldDepartment && oldDepartment.toString() !== newDepartment) {
      await Department.findByIdAndUpdate(
        oldDepartment,
        { $pull: { employees: employeeId } }
      );
    }
    
    if (newDepartment && oldDepartment?.toString() !== newDepartment) {
      await Department.findByIdAndUpdate(
        newDepartment,
        { $addToSet: { employees: employeeId } }
      );
    }
    
    res.json({
      message: 'Employee updated successfully',
      employee: updatedEmployee
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error updating employee', 
      error: error.message 
    });
  }
});

// Deactivate/Activate employee
router.patch('/employees/:id/status', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { isActive } = req.body;
    const employeeId = req.params.id;
    
    const employee = await User.findByIdAndUpdate(
      employeeId,
      { isActive },
      { new: true }
    ).select('-password');
    
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    
    res.json({
      message: `Employee ${isActive ? 'activated' : 'deactivated'} successfully`,
      employee
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error updating employee status', 
      error: error.message 
    });
  }
});

// ================ DEPARTMENT MANAGEMENT ================

// Get all departments
router.get('/departments', verifyToken, requireAdminOrManager, async (req, res) => {
  try {
    const departments = await Department.find({ isActive: true })
      .populate('manager', 'name email')
      .populate('employees', 'name email employeeId');
    
    res.json(departments);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching departments', 
      error: error.message 
    });
  }
});

// Create department
router.post('/departments', verifyToken, requireAdmin, async (req, res) => {
  try {
    const department = new Department(req.body);
    await department.save();
    
    const populatedDepartment = await Department.findById(department._id)
      .populate('manager', 'name email');
    
    res.status(201).json({
      message: 'Department created successfully',
      department: populatedDepartment
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error creating department', 
      error: error.message 
    });
  }
});

// Update department
router.put('/departments/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('manager', 'name email')
     .populate('employees', 'name email employeeId');
    
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }
    
    res.json({
      message: 'Department updated successfully',
      department
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error updating department', 
      error: error.message 
    });
  }
});

// ================ ATTENDANCE REPORTS ================

// Get attendance overview/dashboard
router.get('/dashboard', verifyToken, requireAdminOrManager, async (req, res) => {
  try {
    const today = getStartOfDay();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Today's attendance stats
    const todayAttendance = await Attendance.find({ date: today });
    const totalEmployees = await User.countDocuments({ isActive: true, role: { $ne: 'admin' } });
    
    // This month's stats
    const monthlyAttendance = await Attendance.find({
      date: { $gte: startOfMonth, $lte: today }
    });
    
    const dashboard = {
      today: {
        present: todayAttendance.filter(a => a.status === 'present').length,
        late: todayAttendance.filter(a => a.status === 'late').length,
        absent: totalEmployees - todayAttendance.length,
        totalEmployees
      },
      thisMonth: {
        totalAttendanceRecords: monthlyAttendance.length,
        averageAttendanceRate: totalEmployees > 0 
          ? Math.round((monthlyAttendance.length / (totalEmployees * today.getDate())) * 100) 
          : 0,
        totalWorkingHours: monthlyAttendance.reduce((sum, a) => sum + (a.workingHours || 0), 0)
      }
    };
    
    res.json(dashboard);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching dashboard data', 
      error: error.message 
    });
  }
});

// Get detailed attendance report
router.get('/reports/attendance', verifyToken, requireAdminOrManager, async (req, res) => {
  try {
    const { 
      startDate, 
      endDate, 
      department, 
      status,
      page = 1,
      limit = 50
    } = req.query;
    
    // Build query
    const query = {};
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = getEndOfDay(new Date(endDate));
    }
    
    if (status) {
      query.status = status;
    }
    
    // Get attendance records
    let attendanceQuery = Attendance.find(query)
      .populate({
        path: 'userId',
        select: 'name email employeeId department',
        populate: {
          path: 'department',
          select: 'name'
        }
      })
      .sort({ date: -1, 'userId.name': 1 });
    
    // Filter by department if specified
    if (department) {
      const users = await User.find({ department }).select('_id');
      const userIds = users.map(u => u._id);
      query.userId = { $in: userIds };
      attendanceQuery = Attendance.find(query)
        .populate({
          path: 'userId',
          select: 'name email employeeId department',
          populate: {
            path: 'department',
            select: 'name'
          }
        })
        .sort({ date: -1, 'userId.name': 1 });
    }
    
    const attendance = await attendanceQuery
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Attendance.countDocuments(query);
    
    res.json({
      attendance,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error generating attendance report', 
      error: error.message 
    });
  }
});

// Get employee attendance summary report
router.get('/reports/employee-summary', verifyToken, requireAdminOrManager, async (req, res) => {
  try {
    const { startDate, endDate, department } = req.query;
    
    const dateQuery = {};
    if (startDate || endDate) {
      if (startDate) dateQuery.$gte = new Date(startDate);
      if (endDate) dateQuery.$lte = getEndOfDay(new Date(endDate));
    }
    
    // Build user query
    const userQuery = { isActive: true, role: { $ne: 'admin' } };
    if (department) {
      userQuery.department = department;
    }
    
    const employees = await User.find(userQuery)
      .select('name email employeeId department')
      .populate('department', 'name');
    
    const summaries = await Promise.all(
      employees.map(async (employee) => {
        const attendanceQuery = { userId: employee._id };
        if (Object.keys(dateQuery).length > 0) {
          attendanceQuery.date = dateQuery;
        }
        
        const attendance = await Attendance.find(attendanceQuery);
        
        return {
          employee: {
            id: employee._id,
            name: employee.name,
            email: employee.email,
            employeeId: employee.employeeId,
            department: employee.department?.name || 'No Department'
          },
          summary: {
            totalDays: attendance.length,
            presentDays: attendance.filter(a => a.status === 'present').length,
            lateDays: attendance.filter(a => a.status === 'late').length,
            absentDays: attendance.filter(a => a.status === 'absent').length,
            halfDays: attendance.filter(a => a.status === 'half-day').length,
            totalWorkingHours: attendance.reduce((sum, a) => sum + (a.workingHours || 0), 0),
            averageWorkingHours: attendance.length > 0 
              ? Math.round((attendance.reduce((sum, a) => sum + (a.workingHours || 0), 0) / attendance.length) * 100) / 100
              : 0
          }
        };
      })
    );
    
    res.json(summaries);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error generating employee summary report', 
      error: error.message 
    });
  }
});

module.exports = router;