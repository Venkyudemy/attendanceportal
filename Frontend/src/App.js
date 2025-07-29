import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import EmployeeManagement from './components/EmployeeManagement';
import LeaveManagement from './components/LeaveManagement';
import Settings from './components/Settings';
import EmployeePortal from './components/EmployeePortal';
import Profile from './components/Profile';
import Login from './components/Login';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const handleLogin = (user) => {
    setIsAuthenticated(true);
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  // Role-based routing
  const isAdmin = currentUser?.role === 'admin';
  const isEmployee = currentUser?.role === 'employee';

  return (
    <Router>
      <div className="app">
        <Sidebar currentUser={currentUser} onLogout={handleLogout} isAdmin={isAdmin} />
        <div className="main-content">
          <Routes>
            {isAdmin ? (
              // Admin routes
              <>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/employees" element={<EmployeeManagement />} />
                <Route path="/leave" element={<LeaveManagement />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/employee-portal" element={<Navigate to="/dashboard" replace />} />
              </>
            ) : (
              // Employee routes
              <>
                <Route path="/" element={<Navigate to="/employee-portal" replace />} />
                <Route path="/employee-portal" element={<EmployeePortal currentUser={currentUser} />} />
                <Route path="/profile" element={<Profile currentUser={currentUser} />} />
                <Route path="/dashboard" element={<Navigate to="/employee-portal" replace />} />
                <Route path="/employees" element={<Navigate to="/employee-portal" replace />} />
                <Route path="/leave" element={<Navigate to="/employee-portal" replace />} />
                <Route path="/settings" element={<Navigate to="/employee-portal" replace />} />
              </>
            )}
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App; 