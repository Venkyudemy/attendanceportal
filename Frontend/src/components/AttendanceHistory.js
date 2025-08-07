import React, { useState, useEffect } from 'react';
import { FaCalendarAlt, FaClock, FaFilter, FaDownload, FaEye } from 'react-icons/fa';
import { format, parseISO } from 'date-fns';
import { attendanceAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import './AttendanceHistory.css';

const AttendanceHistory = () => {
  const { user } = useAuth();
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    status: '',
    page: 1,
    limit: 10
  });
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Fetch attendance history
  const fetchAttendanceHistory = async () => {
    try {
      setLoading(true);
      const params = {};
      
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.status) params.status = filters.status;
      params.page = filters.page;
      params.limit = filters.limit;

      const response = await attendanceAPI.getHistory(null, params);
      
      setAttendanceData(response.data.attendance);
      setTotalPages(response.data.totalPages);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Error fetching attendance history:', error);
      toast.error('Failed to fetch attendance history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceHistory();
  }, [filters]);

  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
      page: 1 // Reset to first page when filtering
    }));
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    setFilters(prev => ({
      ...prev,
      page: newPage
    }));
  };

  // Clear filters
  const clearFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      status: '',
      page: 1,
      limit: 10
    });
  };

  // Format working hours
  const formatWorkingHours = (hours) => {
    if (!hours) return '0:00';
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}:${m.toString().padStart(2, '0')}`;
  };

  // Get status badge class
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'present': return 'status-present';
      case 'late': return 'status-late';
      case 'absent': return 'status-absent';
      case 'half-day': return 'status-half-day';
      default: return 'status-default';
    }
  };

  return (
    <div className="attendance-history">
      <div className="history-header">
        <h1>
          <FaCalendarAlt className="header-icon" />
          Attendance History
        </h1>
        <div className="header-actions">
          <button className="export-btn">
            <FaDownload />
            Export
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filters-row">
          <div className="filter-group">
            <label htmlFor="startDate">From Date</label>
            <input
              type="date"
              id="startDate"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
            />
          </div>
          
          <div className="filter-group">
            <label htmlFor="endDate">To Date</label>
            <input
              type="date"
              id="endDate"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
            />
          </div>
          
          <div className="filter-group">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
            >
              <option value="">All Status</option>
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent</option>
              <option value="half-day">Half Day</option>
            </select>
          </div>
          
          <div className="filter-actions">
            <button onClick={clearFilters} className="clear-filters-btn">
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      <div className="results-summary">
        <p>Showing {attendanceData.length} of {total} records</p>
      </div>

      {/* Attendance Table */}
      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading attendance history...</p>
        </div>
      ) : attendanceData.length === 0 ? (
        <div className="no-data">
          <FaCalendarAlt className="no-data-icon" />
          <h3>No Attendance Records Found</h3>
          <p>No attendance records match your current filters.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
                <th>Clock In</th>
                <th>Clock Out</th>
                <th>Working Hours</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {attendanceData.map((record) => (
                <tr key={record._id}>
                  <td className="date-cell">
                    {format(parseISO(record.date), 'MMM dd, yyyy')}
                    <span className="day-name">
                      {format(parseISO(record.date), 'EEEE')}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${getStatusBadgeClass(record.status)}`}>
                      {record.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="time-cell">
                    <FaClock className="time-icon" />
                    {record.clockIn ? format(parseISO(record.clockIn), 'HH:mm') : '-'}
                  </td>
                  <td className="time-cell">
                    <FaClock className="time-icon" />
                    {record.clockOut ? format(parseISO(record.clockOut), 'HH:mm') : '-'}
                  </td>
                  <td className="hours-cell">
                    {formatWorkingHours(record.workingHours)}
                  </td>
                  <td className="notes-cell">
                    {record.notes || '-'}
                  </td>
                  <td className="actions-cell">
                    <button className="view-btn" title="View Details">
                      <FaEye />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => handlePageChange(filters.page - 1)}
            disabled={filters.page === 1}
            className="pagination-btn"
          >
            Previous
          </button>
          
          <div className="pagination-info">
            Page {filters.page} of {totalPages}
          </div>
          
          <button 
            onClick={() => handlePageChange(filters.page + 1)}
            disabled={filters.page === totalPages}
            className="pagination-btn"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default AttendanceHistory;