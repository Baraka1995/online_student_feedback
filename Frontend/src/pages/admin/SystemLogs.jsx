import React, { useState, useEffect } from 'react';
import axiosInstance from '../../config/axios';

const SystemLogs = () => {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('today');

  useEffect(() => {
    loadLogs();
  }, []);

  useEffect(() => {
    filterLogs();
  }, [logs, actionFilter, userFilter, dateFilter]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/api/admin/logs');
      setLogs(response.data.data.logs);
    } catch (err) {
      console.error('Error loading system logs:', err);
      setError('Failed to load system logs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filterLogs = () => {
    let filtered = logs;

    // Filter by action
    if (actionFilter !== 'all') {
      filtered = filtered.filter(log => log.action === actionFilter);
    }

    // Filter by user
    if (userFilter) {
      filtered = filtered.filter(log =>
        log.user_email?.toLowerCase().includes(userFilter.toLowerCase()) ||
        log.user_name?.toLowerCase().includes(userFilter.toLowerCase())
      );
    }

    // Filter by date
    const now = new Date();
    if (dateFilter === 'today') {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      filtered = filtered.filter(log => new Date(log.timestamp) >= today);
    } else if (dateFilter === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filtered = filtered.filter(log => new Date(log.timestamp) >= weekAgo);
    } else if (dateFilter === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      filtered = filtered.filter(log => new Date(log.timestamp) >= monthAgo);
    }

    setFilteredLogs(filtered);
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'login': return '🔐';
      case 'logout': return '🚪';
      case 'register': return '📝';
      case 'feedback_submit': return '📋';
      case 'user_create': return '👤';
      case 'user_update': return '✏️';
      case 'user_delete': return '🗑️';
      case 'profile_update': return '👤';
      case 'password_change': return '🔑';
      default: return '📊';
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'login': return '#28a745';
      case 'logout': return '#6c757d';
      case 'register': return '#007bff';
      case 'feedback_submit': return '#17a2b8';
      case 'user_create': return '#28a745';
      case 'user_update': return '#ffc107';
      case 'user_delete': return '#dc3545';
      case 'profile_update': return '#6f42c1';
      case 'password_change': return '#fd7e14';
      default: return '#6c757d';
    }
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading system logs...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">System Logs</h1>
        <p className="page-subtitle">
          Monitor system activity and user actions
        </p>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="card">
        <div className="card-body">
          <div className="grid grid-4">
            <div className="form-group">
              <label htmlFor="action-filter">Filter by Action:</label>
              <select
                id="action-filter"
                className="form-control"
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
              >
                <option value="all">All Actions</option>
                <option value="login">Login</option>
                <option value="logout">Logout</option>
                <option value="register">Registration</option>
                <option value="feedback_submit">Feedback Submission</option>
                <option value="user_create">User Creation</option>
                <option value="user_update">User Update</option>
                <option value="user_delete">User Deletion</option>
                <option value="profile_update">Profile Update</option>
                <option value="password_change">Password Change</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="user-filter">Filter by User:</label>
              <input
                type="text"
                id="user-filter"
                className="form-control"
                placeholder="Search by user name or email..."
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="date-filter">Time Period:</label>
              <select
                id="date-filter"
                className="form-control"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              >
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
                <option value="all">All Time</option>
              </select>
            </div>
            <div className="form-group">
              <label>&nbsp;</label>
              <button className="btn btn-outline" onClick={loadLogs}>
                Refresh Logs
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Logs Summary */}
      <div className="grid grid-4">
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#007bff' }}>
            📊
          </div>
          <div className="stats-content">
            <div className="stats-number">{filteredLogs.length}</div>
            <div className="stats-label">Total Entries</div>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#28a745' }}>
            🔐
          </div>
          <div className="stats-content">
            <div className="stats-number">
              {filteredLogs.filter(log => log.action === 'login').length}
            </div>
            <div className="stats-label">Login Events</div>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#17a2b8' }}>
            📋
          </div>
          <div className="stats-content">
            <div className="stats-number">
              {filteredLogs.filter(log => log.action === 'feedback_submit').length}
            </div>
            <div className="stats-label">Feedback Submissions</div>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#ffc107' }}>
            👤
          </div>
          <div className="stats-content">
            <div className="stats-number">
              {new Set(filteredLogs.map(log => log.user_id)).size}
            </div>
            <div className="stats-label">Unique Users</div>
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            System Activity Logs ({filteredLogs.length})
          </h2>
        </div>
        <div className="card-body">
          {filteredLogs.length > 0 ? (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Action</th>
                    <th>User</th>
                    <th>IP Address</th>
                    <th>Details</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log) => (
                    <tr key={log.id}>
                      <td>
                        <div style={{ fontSize: '0.9rem' }}>
                          {formatTimestamp(log.timestamp)}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontSize: '1.2rem' }}>
                            {getActionIcon(log.action)}
                          </span>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '0.25rem 0.5rem',
                              borderRadius: '12px',
                              fontSize: '0.8rem',
                              fontWeight: 'bold',
                              color: 'white',
                              backgroundColor: getActionColor(log.action)
                            }}
                          >
                            {log.action.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div>
                          <strong>{log.user_name || 'System'}</strong>
                          <br />
                          <small style={{ color: '#666' }}>
                            {log.user_email || 'N/A'}
                          </small>
                        </div>
                      </td>
                      <td>
                        <code style={{ fontSize: '0.85rem' }}>
                          {log.ip_address || 'N/A'}
                        </code>
                      </td>
                      <td>
                        <div style={{ maxWidth: '300px' }}>
                          {log.details && (
                            <small style={{ color: '#666' }}>
                              {log.details}
                            </small>
                          )}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`status-badge ${
                            log.status === 'success' ? 'status-success' : 
                            log.status === 'failed' ? 'status-error' : 
                            'status-warning'
                          }`}
                        >
                          {log.status || 'success'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
              <h3 style={{ color: '#666', marginBottom: '1rem' }}>No Logs Found</h3>
              <p style={{ color: '#999' }}>
                No system logs match your current filter criteria.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Export Options */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Export Options</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-3">
            <button className="btn btn-outline">
              📄 Export as CSV
            </button>
            <button className="btn btn-outline">
              📊 Export as Excel
            </button>
            <button className="btn btn-outline">
              📋 Generate Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemLogs;
