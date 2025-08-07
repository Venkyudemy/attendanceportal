import React, { useState, useEffect } from 'react';
import { FaClock, FaMapMarkerAlt, FaPlay, FaStop, FaCalendarAlt, FaHourglass } from 'react-icons/fa';
import { format, differenceInHours, differenceInMinutes } from 'date-fns';
import { attendanceAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import './AttendanceTracker.css';

const AttendanceTracker = () => {
  const { user } = useAuth();
  const [attendanceStatus, setAttendanceStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Get user's location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          setLocationError('Location access denied. You can still clock in/out without location.');
          console.warn('Location error:', error);
        }
      );
    } else {
      setLocationError('Geolocation is not supported by this browser.');
    }
  }, []);

  // Fetch today's attendance status
  const fetchAttendanceStatus = async () => {
    try {
      setLoading(true);
      const response = await attendanceAPI.getTodayStatus();
      setAttendanceStatus(response.data);
    } catch (error) {
      console.error('Error fetching attendance status:', error);
      toast.error('Failed to fetch attendance status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceStatus();
  }, []);

  // Clock In function
  const handleClockIn = async () => {
    try {
      setActionLoading(true);
      const locationData = location ? { 
        latitude: location.latitude, 
        longitude: location.longitude 
      } : {};

      const response = await attendanceAPI.clockIn(locationData);
      
      toast.success('Clocked in successfully!');
      fetchAttendanceStatus(); // Refresh status
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to clock in';
      toast.error(errorMessage);
    } finally {
      setActionLoading(false);
    }
  };

  // Clock Out function
  const handleClockOut = async () => {
    try {
      setActionLoading(true);
      const locationData = location ? { 
        latitude: location.latitude, 
        longitude: location.longitude 
      } : {};

      const response = await attendanceAPI.clockOut(locationData);
      
      toast.success('Clocked out successfully!');
      fetchAttendanceStatus(); // Refresh status
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to clock out';
      toast.error(errorMessage);
    } finally {
      setActionLoading(false);
    }
  };

  // Calculate working hours
  const getWorkingHours = () => {
    if (!attendanceStatus?.attendance?.clockIn) return '0:00';
    
    const clockIn = new Date(attendanceStatus.attendance.clockIn);
    const clockOut = attendanceStatus.attendance.clockOut 
      ? new Date(attendanceStatus.attendance.clockOut)
      : currentTime;
    
    const hours = differenceInHours(clockOut, clockIn);
    const minutes = differenceInMinutes(clockOut, clockIn) % 60;
    
    return `${hours}:${minutes.toString().padStart(2, '0')}`;
  };

  // Get status badge color
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'present': return 'status-present';
      case 'late': return 'status-late';
      case 'absent': return 'status-absent';
      case 'half-day': return 'status-half-day';
      default: return 'status-default';
    }
  };

  if (loading) {
    return (
      <div className="attendance-tracker loading">
        <div className="loading-spinner"></div>
        <p>Loading attendance status...</p>
      </div>
    );
  }

  const hasClockIn = attendanceStatus?.hasClockIn;
  const hasClockOut = attendanceStatus?.hasClockOut;
  const attendance = attendanceStatus?.attendance;

  return (
    <div className="attendance-tracker">
      <div className="tracker-header">
        <h2>
          <FaClock className="header-icon" />
          Attendance Tracker
        </h2>
        <div className="current-time">
          {format(currentTime, 'EEEE, MMMM dd, yyyy')}
          <span className="time">{format(currentTime, 'HH:mm:ss')}</span>
        </div>
      </div>

      <div className="tracker-content">
        <div className="status-section">
          <div className="status-card">
            <h3>Today's Status</h3>
            <div className="status-info">
              {hasClockIn ? (
                <>
                  <div className={`status-badge ${getStatusBadgeClass(attendance?.status)}`}>
                    {attendance?.status?.toUpperCase() || 'CHECKED IN'}
                  </div>
                  <div className="time-info">
                    <div className="time-entry">
                      <FaPlay className="time-icon" />
                      <span>Clock In: {format(new Date(attendance.clockIn), 'HH:mm')}</span>
                    </div>
                    {hasClockOut && (
                      <div className="time-entry">
                        <FaStop className="time-icon" />
                        <span>Clock Out: {format(new Date(attendance.clockOut), 'HH:mm')}</span>
                      </div>
                    )}
                    <div className="working-hours">
                      <FaHourglass className="time-icon" />
                      <span>Working Hours: {getWorkingHours()}</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="no-attendance">
                  <p>You haven't clocked in today</p>
                </div>
              )}
            </div>
          </div>

          {location && (
            <div className="location-info">
              <FaMapMarkerAlt className="location-icon" />
              <span>Location tracking enabled</span>
            </div>
          )}

          {locationError && (
            <div className="location-error">
              <FaMapMarkerAlt className="location-icon" />
              <span>{locationError}</span>
            </div>
          )}
        </div>

        <div className="action-section">
          {!hasClockIn ? (
            <button 
              className="clock-btn clock-in-btn"
              onClick={handleClockIn}
              disabled={actionLoading}
            >
              <FaPlay className="btn-icon" />
              {actionLoading ? 'Clocking In...' : 'Clock In'}
            </button>
          ) : !hasClockOut ? (
            <button 
              className="clock-btn clock-out-btn"
              onClick={handleClockOut}
              disabled={actionLoading}
            >
              <FaStop className="btn-icon" />
              {actionLoading ? 'Clocking Out...' : 'Clock Out'}
            </button>
          ) : (
            <div className="completed-day">
              <FaCalendarAlt className="completed-icon" />
              <span>Day completed!</span>
            </div>
          )}
        </div>

        {attendance?.notes && (
          <div className="notes-section">
            <h4>Notes:</h4>
            <p>{attendance.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceTracker;