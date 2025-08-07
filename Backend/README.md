# Attendance Portal Backend API

A comprehensive backend API for an employee attendance management system built with Node.js, Express, and MongoDB.

## 🚀 Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Employee Management**: Complete CRUD operations for employee profiles
- **Attendance Tracking**: Clock in/out functionality with location tracking
- **Department Management**: Organize employees into departments
- **Admin Dashboard**: Real-time analytics and reporting
- **Attendance Reports**: Detailed reporting with filtering and pagination
- **Security**: Rate limiting, input validation, and security headers

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, Rate Limiting
- **Logging**: Morgan
- **Validation**: Custom validation utilities

## 📁 Project Structure

```
Backend/
├── models/           # Database models
│   ├── User.js      # Employee/User model
│   ├── Attendance.js # Attendance records
│   └── Department.js # Department model
├── routes/          # API routes
│   ├── auth.js      # Authentication routes
│   ├── attendance.js # Attendance management
│   ├── admin.js     # Admin operations
│   └── user.js      # User profile management
├── middleware/      # Custom middleware
│   └── auth.js      # Authentication middleware
├── utils/           # Utility functions
│   └── validation.js # Validation helpers
├── index.js         # Main server file
└── package.json     # Dependencies
```

## 🔧 Installation & Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Environment setup**:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start MongoDB** (required for full functionality):
   ```bash
   # On Ubuntu/Debian
   sudo systemctl start mongod
   
   # On macOS with Homebrew
   brew services start mongodb-community
   ```

4. **Start the server**:
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Attendance
- `POST /api/attendance/clock-in` - Clock in
- `POST /api/attendance/clock-out` - Clock out
- `GET /api/attendance/today` - Today's attendance status
- `GET /api/attendance/history/:userId?` - Attendance history
- `GET /api/attendance/summary/:userId?` - Attendance summary
- `POST /api/attendance/manual-entry` - Manual entry (Admin/Manager)
- `PUT /api/attendance/:attendanceId` - Update attendance (Admin/Manager)
- `DELETE /api/attendance/:attendanceId` - Delete attendance (Admin/Manager)

### Admin
- `GET /api/admin/employees` - List all employees
- `GET /api/admin/employees/:id` - Get employee by ID
- `POST /api/admin/employees` - Create new employee
- `PUT /api/admin/employees/:id` - Update employee
- `PATCH /api/admin/employees/:id/status` - Activate/Deactivate employee
- `GET /api/admin/departments` - List departments
- `POST /api/admin/departments` - Create department
- `PUT /api/admin/departments/:id` - Update department
- `GET /api/admin/dashboard` - Admin dashboard data
- `GET /api/admin/reports/attendance` - Detailed attendance report
- `GET /api/admin/reports/employee-summary` - Employee summary report

### User Profile
- `GET /api/user/profile` - Get current user profile
- `PUT /api/user/profile` - Update profile
- `PUT /api/user/change-password` - Change password
- `GET /api/user/schedule` - Get work schedule

## 🔒 Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### User Roles
- **admin**: Full access to all features
- **manager**: Can manage employees and view reports
- **employee**: Can manage own attendance and profile

## 📊 Data Models

### User/Employee
```javascript
{
  name: String,
  email: String,
  password: String (hashed),
  role: ['admin', 'employee', 'manager'],
  employeeId: String (auto-generated),
  department: ObjectId,
  position: String,
  phone: String,
  address: Object,
  dateOfJoining: Date,
  isActive: Boolean,
  workSchedule: Object
}
```

### Attendance
```javascript
{
  userId: ObjectId,
  date: Date,
  clockIn: Date,
  clockOut: Date,
  status: ['present', 'absent', 'late', 'half-day'],
  workingHours: Number,
  location: { latitude: Number, longitude: Number },
  notes: String,
  isManualEntry: Boolean
}
```

### Department
```javascript
{
  name: String,
  description: String,
  manager: ObjectId,
  employees: [ObjectId],
  isActive: Boolean,
  workingHours: Object
}
```

## 🔧 Environment Variables

```bash
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/attendance_portal
JWT_SECRET=your-super-secret-jwt-key
FRONTEND_URL=http://localhost:3000
```

## 🚦 Status

✅ **Server Status**: Running on http://localhost:5000

The backend server is currently running in the background and ready to accept requests.

⚠️ **Database**: MongoDB connection may fail if not installed. The server will run but database features won't work without MongoDB.

## 🧪 Testing the API

You can test the API using tools like:

- **Postman**: Import the endpoints and test
- **curl**: Command line testing
- **wget**: Alternative command line tool

Example:
```bash
# Test server status
wget -qO- http://localhost:5000

# Register a new user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"123456"}'
```

## 🔍 Troubleshooting

1. **Server won't start**: Check if port 5000 is available
2. **Database errors**: Ensure MongoDB is installed and running
3. **Authentication issues**: Verify JWT_SECRET is set
4. **CORS errors**: Check FRONTEND_URL in environment variables

## 📝 Contributing

1. Follow the existing code structure
2. Add proper error handling
3. Include input validation
4. Write meaningful commit messages
5. Test endpoints before submitting

## 📄 License

This project is for educational purposes.