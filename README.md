# 🏢 Attendance Portal

A comprehensive full-stack attendance management system built with modern web technologies. This system provides real-time attendance tracking, employee management, and detailed reporting capabilities with role-based access control.

![Attendance Portal](https://img.shields.io/badge/Status-Active-green)
![Frontend](https://img.shields.io/badge/Frontend-React-blue)
![Backend](https://img.shields.io/badge/Backend-Node.js-green)
![Database](https://img.shields.io/badge/Database-MongoDB-brightgreen)

## 🚀 Features

### 👥 **User Management**
- **Role-based Authentication** (Admin, Manager, Employee)
- **JWT-based Security** with automatic token refresh
- **Employee Profile Management** with comprehensive details
- **Department Organization** with hierarchical structure

### ⏰ **Attendance Tracking**
- **Real-time Clock In/Out** with GPS location tracking
- **Automatic Late Detection** based on work schedules
- **Working Hours Calculation** with precision timing
- **Manual Entry Support** for admin corrections

### 📊 **Reporting & Analytics**
- **Real-time Dashboard** with live attendance statistics
- **Historical Reports** with advanced filtering
- **Employee Summaries** with attendance analytics
- **Export Capabilities** for data analysis

### 🔒 **Security & Compliance**
- **Secure Authentication** with password hashing
- **Role-based Access Control** for different user levels
- **Input Validation** and SQL injection prevention
- **Rate Limiting** to prevent abuse

## 🏗️ Architecture

```
Attendance Portal
├── Frontend (React.js)          # User Interface
│   ├── Authentication           # Login/Register components
│   ├── Attendance Tracking      # Clock in/out interfaces
│   ├── Dashboard                # Real-time analytics
│   └── Admin Panel              # Management interfaces
│
└── Backend (Node.js + Express)  # API Server
    ├── Authentication API       # JWT-based auth
    ├── Attendance API           # Clock tracking
    ├── User Management API      # Employee operations
    └── Reporting API            # Analytics & reports
```

## 🛠️ Technology Stack

### **Frontend**
- **React 18** - Modern UI library with hooks
- **React Router** - Client-side routing
- **Axios** - HTTP client for API communication
- **React Icons** - Beautiful icon library
- **Date-fns** - Date manipulation utilities
- **React Toastify** - User notifications
- **Recharts** - Data visualization

### **Backend**
- **Node.js** - Runtime environment
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **Bcrypt** - Password hashing
- **Helmet** - Security middleware
- **Morgan** - HTTP request logger

## 🚀 Quick Start

### **Prerequisites**
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- Git

### **Installation**

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/attendance-portal.git
   cd attendance-portal
   ```

2. **Setup Backend**
   ```bash
   cd Backend
   npm install
   cp .env.example .env
   # Edit .env with your configuration
   npm start
   ```

3. **Setup Frontend**
   ```bash
   cd Frontend
   npm install
   npm start
   ```

4. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## ⚙️ Configuration

### **Backend Environment Variables**
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/attendance_portal
JWT_SECRET=your-super-secret-jwt-key
FRONTEND_URL=http://localhost:3000
```

### **Frontend Environment Variables**
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_APP_NAME=Attendance Portal
REACT_APP_VERSION=1.0.0
```

## 📋 API Documentation

### **Authentication Endpoints**
```
POST /api/auth/login      # User login
POST /api/auth/register   # User registration
```

### **Attendance Endpoints**
```
POST /api/attendance/clock-in     # Clock in
POST /api/attendance/clock-out    # Clock out
GET  /api/attendance/today        # Today's status
GET  /api/attendance/history      # Attendance history
GET  /api/attendance/summary      # Attendance summary
```

### **Admin Endpoints**
```
GET  /api/admin/employees         # List employees
POST /api/admin/employees         # Create employee
GET  /api/admin/dashboard         # Dashboard data
GET  /api/admin/reports/attendance # Attendance reports
```

### **User Endpoints**
```
GET  /api/user/profile            # Get user profile
PUT  /api/user/profile            # Update profile
PUT  /api/user/change-password    # Change password
```

## 👤 User Roles

### **Admin**
- Full system access
- Employee management
- System configuration
- All reports and analytics

### **Manager**
- Department employee management
- Attendance oversight
- Department reports
- Manual attendance entries

### **Employee**
- Personal attendance tracking
- Clock in/out functionality
- Personal attendance history
- Profile management

## 🎨 UI Components

### **Modern Design Features**
- **Responsive Layout** - Works on all devices
- **Real-time Updates** - Live clock and status
- **Interactive Charts** - Visual data representation
- **Toast Notifications** - User feedback system
- **Loading States** - Enhanced user experience
- **Form Validation** - Client and server-side validation

## 📱 Mobile Responsive

The application is fully responsive and works seamlessly on:
- 📱 Mobile devices (320px+)
- 📟 Tablets (768px+)
- 💻 Desktop computers (1024px+)
- 🖥️ Large screens (1440px+)

## 🔐 Security Features

- **Password Hashing** with bcrypt
- **JWT Authentication** with secure tokens
- **Role-based Authorization** for route protection
- **Input Sanitization** to prevent XSS attacks
- **Rate Limiting** to prevent brute force attacks
- **CORS Configuration** for secure cross-origin requests
- **Security Headers** with Helmet.js

## 📊 Database Schema

### **User Collection**
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: ['admin', 'manager', 'employee'],
  employeeId: String (auto-generated),
  department: ObjectId,
  isActive: Boolean,
  workSchedule: Object
}
```

### **Attendance Collection**
```javascript
{
  userId: ObjectId,
  date: Date,
  clockIn: Date,
  clockOut: Date,
  status: ['present', 'late', 'absent', 'half-day'],
  workingHours: Number,
  location: { latitude: Number, longitude: Number }
}
```

## 🚀 Deployment

### **Backend Deployment**
```bash
# Build for production
npm run build

# Start production server
npm start
```

### **Frontend Deployment**
```bash
# Build for production
npm run build

# Serve static files
serve -s build
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Development Team** - Initial work and ongoing maintenance

## 🆘 Support

For support, email support@attendanceportal.com or join our Slack channel.

## 🔄 Version History

- **v1.0.0** - Initial release with core functionality
  - User authentication and authorization
  - Real-time attendance tracking
  - Basic reporting capabilities
  - Responsive web interface

## 📈 Future Enhancements

- [ ] Mobile application (React Native)
- [ ] Advanced analytics with machine learning
- [ ] Integration with payroll systems
- [ ] Biometric authentication support
- [ ] Multi-tenant architecture
- [ ] Advanced notification system

---

## 🎯 Getting Started for Developers

### **Project Structure**
```
attendance-portal/
├── Backend/                 # Node.js API Server
│   ├── models/             # MongoDB schemas
│   ├── routes/             # Express routes
│   ├── middleware/         # Custom middleware
│   ├── utils/              # Utility functions
│   └── index.js            # Server entry point
│
├── Frontend/               # React Application  
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # React contexts
│   │   ├── services/       # API services
│   │   └── App.js          # Main app component
│   └── public/             # Static assets
│
└── README.md               # Project documentation
```

### **Development Workflow**
1. Start MongoDB service
2. Run backend development server: `npm run dev`
3. Run frontend development server: `npm start`
4. Access application at http://localhost:3000

---

**Built with ❤️ for modern workforce management**