import axios from 'axios';

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============ AUTH API ============
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    return Promise.resolve();
  }
};

// ============ USER API ============
export const userAPI = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (profileData) => api.put('/user/profile', profileData),
  changePassword: (passwordData) => api.put('/user/change-password', passwordData),
  getSchedule: () => api.get('/user/schedule')
};

// ============ ATTENDANCE API ============
export const attendanceAPI = {
  clockIn: (locationData) => api.post('/attendance/clock-in', locationData),
  clockOut: (locationData) => api.post('/attendance/clock-out', locationData),
  getTodayStatus: () => api.get('/attendance/today'),
  getHistory: (userId, params = {}) => {
    const url = userId ? `/attendance/history/${userId}` : '/attendance/history';
    return api.get(url, { params });
  },
  getSummary: (userId, params = {}) => {
    const url = userId ? `/attendance/summary/${userId}` : '/attendance/summary';
    return api.get(url, { params });
  },
  createManualEntry: (entryData) => api.post('/attendance/manual-entry', entryData),
  updateAttendance: (attendanceId, updateData) => api.put(`/attendance/${attendanceId}`, updateData),
  deleteAttendance: (attendanceId) => api.delete(`/attendance/${attendanceId}`)
};

// ============ ADMIN API ============
export const adminAPI = {
  // Employee Management
  getEmployees: (params = {}) => api.get('/admin/employees', { params }),
  getEmployee: (id) => api.get(`/admin/employees/${id}`),
  createEmployee: (employeeData) => api.post('/admin/employees', employeeData),
  updateEmployee: (id, employeeData) => api.put(`/admin/employees/${id}`, employeeData),
  updateEmployeeStatus: (id, statusData) => api.patch(`/admin/employees/${id}/status`, statusData),
  
  // Department Management
  getDepartments: () => api.get('/admin/departments'),
  createDepartment: (departmentData) => api.post('/admin/departments', departmentData),
  updateDepartment: (id, departmentData) => api.put(`/admin/departments/${id}`, departmentData),
  
  // Dashboard & Reports
  getDashboard: () => api.get('/admin/dashboard'),
  getAttendanceReport: (params = {}) => api.get('/admin/reports/attendance', { params }),
  getEmployeeSummaryReport: (params = {}) => api.get('/admin/reports/employee-summary', { params })
};

// ============ UTILITY FUNCTIONS ============
export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('authToken', token);
  } else {
    localStorage.removeItem('authToken');
  }
};

export const getCurrentUser = () => {
  try {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch (error) {
    return null;
  }
};

export const setCurrentUser = (user) => {
  if (user) {
    localStorage.setItem('user', JSON.stringify(user));
  } else {
    localStorage.removeItem('user');
  }
};

export const isAuthenticated = () => {
  return !!localStorage.getItem('authToken');
};

export const hasRole = (requiredRole) => {
  const user = getCurrentUser();
  if (!user) return false;
  
  if (requiredRole === 'admin') {
    return user.role === 'admin';
  } else if (requiredRole === 'manager') {
    return user.role === 'admin' || user.role === 'manager';
  }
  return true;
};

// Export the axios instance for custom requests
export default api;