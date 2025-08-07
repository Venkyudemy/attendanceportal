const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'employee', 'manager'], default: 'employee' },
  employeeId: { type: String, unique: true, sparse: true },
  department: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Department',
    default: null
  },
  position: { type: String, default: '' },
  phone: { type: String, default: '' },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  dateOfJoining: { type: Date, default: Date.now },
  salary: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  profilePicture: { type: String, default: '' },
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String
  },
  workSchedule: {
    startTime: { type: String, default: '09:00' },
    endTime: { type: String, default: '17:00' },
    workingDays: [{
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    }]
  }
}, { timestamps: true });

// Generate employee ID before saving
userSchema.pre('save', async function(next) {
  if (this.isNew && !this.employeeId) {
    const count = await mongoose.model('User').countDocuments();
    this.employeeId = `EMP${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('User', userSchema); 