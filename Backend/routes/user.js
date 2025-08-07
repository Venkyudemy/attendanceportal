const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { verifyToken } = require('../middleware/auth');
const { validateUserData, isValidEmail } = require('../utils/validation');

const router = express.Router();

// Get current user profile
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('department', 'name description workingHours');
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching profile', 
      error: error.message 
    });
  }
});

// Update user profile
router.put('/profile', verifyToken, async (req, res) => {
  try {
    const { 
      name, 
      phone, 
      address, 
      emergencyContact,
      profilePicture 
    } = req.body;
    
    // Only allow employees to update certain fields
    const allowedUpdates = {
      name,
      phone,
      address,
      emergencyContact,
      profilePicture
    };
    
    // Remove undefined values
    Object.keys(allowedUpdates).forEach(key => 
      allowedUpdates[key] === undefined && delete allowedUpdates[key]
    );
    
    // Validate name if provided
    if (name && name.trim().length < 2) {
      return res.status(400).json({ 
        message: 'Name must be at least 2 characters long' 
      });
    }
    
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      allowedUpdates,
      { new: true }
    ).select('-password').populate('department', 'name description');
    
    res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error updating profile', 
      error: error.message 
    });
  }
});

// Change password
router.put('/change-password', verifyToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        message: 'Current password and new password are required' 
      });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ 
        message: 'New password must be at least 6 characters long' 
      });
    }
    
    // Get user with password
    const user = await User.findById(req.user._id);
    
    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ 
        message: 'Current password is incorrect' 
      });
    }
    
    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Update password
    await User.findByIdAndUpdate(req.user._id, { 
      password: hashedPassword 
    });
    
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error changing password', 
      error: error.message 
    });
  }
});

// Get user work schedule
router.get('/schedule', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('workSchedule')
      .populate('department', 'workingHours');
    
    // Use department schedule if user schedule is not set
    const schedule = user.workSchedule.startTime && user.workSchedule.endTime 
      ? user.workSchedule 
      : user.department?.workingHours || {
          startTime: '09:00',
          endTime: '17:00',
          workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
        };
    
    res.json(schedule);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching schedule', 
      error: error.message 
    });
  }
});

module.exports = router;