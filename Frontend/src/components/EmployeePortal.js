import React, { useState, useEffect } from 'react';
import './EmployeePortal.css';

const EmployeePortal = ({ currentUser }) => {
  const [attendanceData, setAttendanceData] = useState({
    today: {
      checkIns: ['09:15 AM'],
      checkOuts: [],
      status: 'Present',
      totalHours: 0
    },
    thisWeek: {
      present: 4,
      absent: 1,
      late: 1,
      totalHours: 32
    },
    thisMonth: {
      present: 18,
      absent: 2,
      late: 3,
      totalHours: 144
    }
  });

  const [leaveBalance, setLeaveBalance] = useState({
    annual: { total: 20, used: 5, remaining: 15 },
    sick: { total: 10, used: 2, remaining: 8 },
    personal: { total: 5, used: 1, remaining: 4 }
  });

  const [recentAttendance, setRecentAttendance] = useState([
    { date: '2024-01-15', checkIn: '09:15 AM', checkOut: '05:30 PM', status: 'Present', hours: 8.25 },
    { date: '2024-01-14', checkIn: '09:45 AM', checkOut: '05:30 PM', status: 'Late', hours: 7.75 },
    { date: '2024-01-13', checkIn: '09:00 AM', checkOut: '05:00 PM', status: 'Present', hours: 8.0 },
    { date: '2024-01-12', checkIn: '09:10 AM', checkOut: '05:30 PM', status: 'Present', hours: 8.33 },
    { date: '2024-01-11', checkIn: null, checkOut: null, status: 'Absent', hours: 0 }
  ]);

  const [myLeaveRequests, setMyLeaveRequests] = useState([
    {
      id: 1,
      type: 'Annual Leave',
      startDate: '2024-02-01',
      endDate: '2024-02-05',
      reason: 'Family vacation',
      status: 'Approved',
      days: 5
    },
    {
      id: 2,
      type: 'Sick Leave',
      startDate: '2024-01-20',
      endDate: '2024-01-20',
      reason: 'Not feeling well',
      status: 'Pending',
      days: 1
    }
  ]);

  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [leaveFormData, setLeaveFormData] = useState({
    type: '',
    startDate: '',
    endDate: '',
    reason: ''
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleCheckIn = () => {
    const now = new Date();
    const newCheckIn = now.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
    
    setAttendanceData(prev => ({
      ...prev,
      today: {
        ...prev.today,
        checkIns: [...prev.today.checkIns, newCheckIn],
        status: 'Present'
      }
    }));
  };

  const handleCheckOut = () => {
    const now = new Date();
    const newCheckOut = now.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
    
    setAttendanceData(prev => ({
      ...prev,
      today: {
        ...prev.today,
        checkOuts: [...prev.today.checkOuts, newCheckOut],
        totalHours: prev.today.totalHours + 4 // Mock hours calculation
      }
    }));
  };

  const handleLeaveSubmit = (e) => {
    e.preventDefault();
    
    const startDate = new Date(leaveFormData.startDate);
    const endDate = new Date(leaveFormData.endDate);
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

    const newLeaveRequest = {
      id: Date.now(),
      ...leaveFormData,
      status: 'Pending',
      days
    };

    setMyLeaveRequests([...myLeaveRequests, newLeaveRequest]);
    
    setLeaveFormData({
      type: '',
      startDate: '',
      endDate: '',
      reason: ''
    });
    setShowLeaveForm(false);
  };

  const handleInputChange = (e) => {
    setLeaveFormData({
      ...leaveFormData,
      [e.target.name]: e.target.value
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Present': return 'success';
      case 'Late': return 'warning';
      case 'Absent': return 'danger';
      case 'Approved': return 'success';
      case 'Pending': return 'warning';
      case 'Rejected': return 'danger';
      default: return 'secondary';
    }
  };

  const isWorkingHours = () => {
    const hour = currentTime.getHours();
    return hour >= 9 && hour < 17;
  };

  return (
    <div className="employee-portal">
      <div className="page-header">
        <h1 className="page-title">Employee Portal</h1>
        <p className="page-subtitle">
          Welcome back, {currentUser?.name || 'Employee'}! 
          {currentUser?.employeeId && ` (${currentUser.employeeId})`}
        </p>
        {currentUser?.department && currentUser?.position && (
          <p className="employee-info">
            {currentUser.department} • {currentUser.position}
          </p>
        )}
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

      <div className="attendance-actions">
        <div className="action-card">
          <h3>Today's Attendance</h3>
          <div className="attendance-status">
            <div className="status-item">
              <span className="label">Check Ins:</span>
              <span className="value">
                {attendanceData.today.checkIns.length > 0 
                  ? attendanceData.today.checkIns.join(', ') 
                  : 'No check-ins today'}
              </span>
            </div>
            <div className="status-item">
              <span className="label">Check Outs:</span>
              <span className="value">
                {attendanceData.today.checkOuts.length > 0 
                  ? attendanceData.today.checkOuts.join(', ') 
                  : 'No check-outs today'}
              </span>
            </div>
            <div className="status-item">
              <span className="label">Status:</span>
              <span className={`status-badge ${getStatusColor(attendanceData.today.status)}`}>
                {attendanceData.today.status}
              </span>
            </div>
            {attendanceData.today.totalHours > 0 && (
              <div className="status-item">
                <span className="label">Total Hours:</span>
                <span className="value">{attendanceData.today.totalHours} hrs</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="check-in-out-section">
          <div className="check-in-out-card">
            <div className="check-in-out-header">
              <h3>Quick Actions</h3>
              <div className="current-time-display">
                {currentTime.toLocaleTimeString()}
              </div>
            </div>
            
            <div className="check-in-out-buttons">
              <button 
                className="check-in-btn"
                onClick={handleCheckIn}
              >
                <div className="btn-icon">✅</div>
                <div className="btn-content">
                  <div className="btn-title">Check In</div>
                  <div className="btn-subtitle">Start your shift ({attendanceData.today.checkIns.length} times today)</div>
                </div>
              </button>
              
              <button 
                className="check-out-btn"
                onClick={handleCheckOut}
              >
                <div className="btn-icon">🚪</div>
                <div className="btn-content">
                  <div className="btn-title">Check Out</div>
                  <div className="btn-subtitle">End your shift ({attendanceData.today.checkOuts.length} times today)</div>
                </div>
              </button>
            </div>
            
            {attendanceData.today.checkIns.length > 0 && (
              <div className="attendance-summary">
                <div className="summary-item">
                  <span className="summary-label">Check Ins Today:</span>
                  <span className="summary-value">{attendanceData.today.checkIns.length}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Check Outs Today:</span>
                  <span className="summary-value">{attendanceData.today.checkOuts.length}</span>
                </div>
                {attendanceData.today.totalHours > 0 && (
                  <div className="summary-item">
                    <span className="summary-label">Total Hours:</span>
                    <span className="summary-value">{attendanceData.today.totalHours} hrs</span>
                  </div>
                )}
                <div className="summary-item">
                  <span className="summary-label">Last Check In:</span>
                  <span className="summary-value">{attendanceData.today.checkIns[attendanceData.today.checkIns.length - 1]}</span>
                </div>
                {attendanceData.today.checkOuts.length > 0 && (
                  <div className="summary-item">
                    <span className="summary-label">Last Check Out:</span>
                    <span className="summary-value">{attendanceData.today.checkOuts[attendanceData.today.checkOuts.length - 1]}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{attendanceData.thisWeek.present}</div>
          <div className="stat-label">Present This Week</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{attendanceData.thisWeek.totalHours}</div>
          <div className="stat-label">Hours This Week</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{attendanceData.thisMonth.present}</div>
          <div className="stat-label">Present This Month</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{attendanceData.thisMonth.totalHours}</div>
          <div className="stat-label">Hours This Month</div>
        </div>
      </div>

      <div className="content-grid">
        <div className="leave-balance">
          <h3>Leave Balance</h3>
          <div className="leave-cards">
            <div className="leave-card">
              <div className="leave-type">Annual Leave</div>
              <div className="leave-stats">
                <span className="remaining">{leaveBalance.annual.remaining}</span>
                <span className="separator">/</span>
                <span className="total">{leaveBalance.annual.total}</span>
              </div>
              <div className="leave-progress">
                <div 
                  className="progress-bar" 
                  style={{ width: `${(leaveBalance.annual.used / leaveBalance.annual.total) * 100}%` }}
                ></div>
              </div>
            </div>
            <div className="leave-card">
              <div className="leave-type">Sick Leave</div>
              <div className="leave-stats">
                <span className="remaining">{leaveBalance.sick.remaining}</span>
                <span className="separator">/</span>
                <span className="total">{leaveBalance.sick.total}</span>
              </div>
              <div className="leave-progress">
                <div 
                  className="progress-bar" 
                  style={{ width: `${(leaveBalance.sick.used / leaveBalance.sick.total) * 100}%` }}
                ></div>
              </div>
            </div>
            <div className="leave-card">
              <div className="leave-type">Personal Leave</div>
              <div className="leave-stats">
                <span className="remaining">{leaveBalance.personal.remaining}</span>
                <span className="separator">/</span>
                <span className="total">{leaveBalance.personal.total}</span>
              </div>
              <div className="leave-progress">
                <div 
                  className="progress-bar" 
                  style={{ width: `${(leaveBalance.personal.used / leaveBalance.personal.total) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
          <button 
            className="btn btn-primary"
            onClick={() => setShowLeaveForm(true)}
          >
            Request Leave
          </button>
        </div>

        <div className="recent-attendance">
          <h3>Recent Attendance</h3>
          <div className="attendance-list">
            {recentAttendance.map((record, index) => (
              <div key={index} className="attendance-item">
                <div className="attendance-date">
                  {new Date(record.date).toLocaleDateString()}
                </div>
                <div className="attendance-details">
                  <div className="time-info">
                    {record.checkIn && <span>In: {record.checkIn}</span>}
                    {record.checkOut && <span>Out: {record.checkOut}</span>}
                  </div>
                  <div className="status-info">
                    <span className={`status-badge ${getStatusColor(record.status)}`}>
                      {record.status}
                    </span>
                    {record.hours > 0 && <span className="hours">{record.hours}h</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="my-leave-requests">
        <h3>My Leave Requests</h3>
        <div className="leave-requests-table">
          <table className="table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Duration</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {myLeaveRequests.map((request) => (
                <tr key={request.id}>
                  <td>
                    <span className="leave-type-badge">
                      {request.type}
                    </span>
                  </td>
                  <td>
                    <div className="leave-duration">
                      <div>{new Date(request.startDate).toLocaleDateString()}</div>
                      <div>to</div>
                      <div>{new Date(request.endDate).toLocaleDateString()}</div>
                      <div className="days-count">({request.days} days)</div>
                    </div>
                  </td>
                  <td>
                    <div className="leave-reason">{request.reason}</div>
                  </td>
                  <td>
                    <span className={`status-badge ${getStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                  </td>
                  <td>{new Date().toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showLeaveForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Request Leave</h3>
              <button 
                className="close-btn"
                onClick={() => setShowLeaveForm(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleLeaveSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Leave Type</label>
                  <select
                    name="type"
                    value={leaveFormData.type}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Leave Type</option>
                    <option value="Annual Leave">Annual Leave</option>
                    <option value="Sick Leave">Sick Leave</option>
                    <option value="Personal Leave">Personal Leave</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Days</label>
                  <div className="days-display">
                    {leaveFormData.startDate && leaveFormData.endDate ? 
                      Math.ceil((new Date(leaveFormData.endDate) - new Date(leaveFormData.startDate)) / (1000 * 60 * 60 * 24)) + 1 : 0
                    } days
                  </div>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Start Date</label>
                  <input
                    type="date"
                    name="startDate"
                    value={leaveFormData.startDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input
                    type="date"
                    name="endDate"
                    value={leaveFormData.endDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Reason</label>
                <textarea
                  name="reason"
                  value={leaveFormData.reason}
                  onChange={handleInputChange}
                  rows="3"
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn" onClick={() => setShowLeaveForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeePortal; 