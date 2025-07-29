import React, { useState, useEffect } from 'react';
import './Dashboard.css';

const Dashboard = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [attendanceData, setAttendanceData] = useState({
    totalEmployees: 45,
    presentToday: 38,
    absentToday: 5,
    onLeave: 2,
    lateArrivals: 3
  });

  const [recentActivities] = useState([
    {
      id: 1,
      type: 'check-in',
      employee: 'Sarah Johnson',
      time: '09:15 AM',
      status: 'On Time'
    },
    {
      id: 2,
      type: 'check-out',
      employee: 'Mike Chen',
      time: '05:30 PM',
      status: 'Regular'
    },
    {
      id: 3,
      type: 'leave',
      employee: 'Emily Davis',
      time: '10:00 AM',
      status: 'Sick Leave'
    },
    {
      id: 4,
      type: 'check-in',
      employee: 'David Wilson',
      time: '09:45 AM',
      status: 'Late'
    },
    {
      id: 5,
      type: 'check-in',
      employee: 'Lisa Brown',
      time: '08:55 AM',
      status: 'On Time'
    }
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const attendanceRate = Math.round((attendanceData.presentToday / attendanceData.totalEmployees) * 100);

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">
          Welcome back! Here's what's happening today.
        </p>
      </div>

      <div className="time-display">
        <div className="current-time">
          {currentTime.toLocaleTimeString()}
        </div>
        <div className="current-date">
          {currentTime.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{attendanceData.totalEmployees}</div>
          <div className="stat-label">Total Employees</div>
        </div>
        <div className="stat-card success">
          <div className="stat-number">{attendanceData.presentToday}</div>
          <div className="stat-label">Present Today</div>
        </div>
        <div className="stat-card warning">
          <div className="stat-number">{attendanceData.lateArrivals}</div>
          <div className="stat-label">Late Arrivals</div>
        </div>
        <div className="stat-card danger">
          <div className="stat-number">{attendanceData.absentToday}</div>
          <div className="stat-label">Absent Today</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{attendanceRate}%</div>
          <div className="stat-label">Attendance Rate</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{attendanceData.onLeave}</div>
          <div className="stat-label">On Leave</div>
        </div>
      </div>

      <div className="content-grid">
        <div className="chart-container">
          <h3>Attendance Overview</h3>
          <div className="attendance-chart">
            <div className="chart-bar">
              <div className="bar-label">Present</div>
              <div className="bar-container">
                <div 
                  className="bar-fill present" 
                  style={{ width: `${(attendanceData.presentToday / attendanceData.totalEmployees) * 100}%` }}
                ></div>
              </div>
              <div className="bar-value">{attendanceData.presentToday}</div>
            </div>
            <div className="chart-bar">
              <div className="bar-label">Late</div>
              <div className="bar-container">
                <div 
                  className="bar-fill late" 
                  style={{ width: `${(attendanceData.lateArrivals / attendanceData.totalEmployees) * 100}%` }}
                ></div>
              </div>
              <div className="bar-value">{attendanceData.lateArrivals}</div>
            </div>
            <div className="chart-bar">
              <div className="bar-label">Absent</div>
              <div className="bar-container">
                <div 
                  className="bar-fill absent" 
                  style={{ width: `${(attendanceData.absentToday / attendanceData.totalEmployees) * 100}%` }}
                ></div>
              </div>
              <div className="bar-value">{attendanceData.absentToday}</div>
            </div>
            <div className="chart-bar">
              <div className="bar-label">On Leave</div>
              <div className="bar-container">
                <div 
                  className="bar-fill leave" 
                  style={{ width: `${(attendanceData.onLeave / attendanceData.totalEmployees) * 100}%` }}
                ></div>
              </div>
              <div className="bar-value">{attendanceData.onLeave}</div>
            </div>
          </div>
        </div>

        <div className="recent-activity">
          <h3>Recent Activities</h3>
          <div className="activity-list">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="activity-item">
                <div className={`activity-icon ${activity.type}`}>
                  {activity.type === 'check-in' ? '✅' : activity.type === 'check-out' ? '🚪' : '📅'}
                </div>
                <div className="activity-details">
                  <h4>{activity.employee}</h4>
                  <p>{activity.time} - {activity.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 