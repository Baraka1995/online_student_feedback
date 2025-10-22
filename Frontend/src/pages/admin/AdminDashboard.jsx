import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/dashboard');
      setDashboardData(response.data.data);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getRatingColor = (rating) => {
    if (rating >= 4.5) return '#28a745';
    if (rating >= 3.5) return '#ffc107';
    if (rating >= 2.5) return '#fd7e14';
    return '#dc3545';
  };

  const getRatingLabel = (rating) => {
    if (rating >= 4.5) return 'Excellent';
    if (rating >= 3.5) return 'Very Good';
    if (rating >= 2.5) return 'Good';
    if (rating >= 1.5) return 'Average';
    return 'Poor';
  };

  const renderStarRating = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<span key={i} className="star star-filled">★</span>);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<span key={i} className="star star-half">★</span>);
      } else {
        stars.push(<span key={i} className="star star-empty">☆</span>);
      }
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-error">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">
          System Overview and Management Portal
        </p>
      </div>

      {/* System Overview Stats */}
      <div className="grid grid-4">
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#007bff' }}>
            👥
          </div>
          <div className="stats-content">
            <div className="stats-number">{dashboardData?.totalUsers || 0}</div>
            <div className="stats-label">Total Users</div>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#28a745' }}>
            👨‍🏫
          </div>
          <div className="stats-content">
            <div className="stats-number">{dashboardData?.totalFaculty || 0}</div>
            <div className="stats-label">Faculty Members</div>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#ffc107' }}>
            🎓
          </div>
          <div className="stats-content">
            <div className="stats-number">{dashboardData?.totalStudents || 0}</div>
            <div className="stats-label">Students</div>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#17a2b8' }}>
            📝
          </div>
          <div className="stats-content">
            <div className="stats-number">{dashboardData?.totalFeedbacks || 0}</div>
            <div className="stats-label">Total Feedback</div>
          </div>
        </div>
      </div>

      {/* System Performance */}
      <div className="grid grid-3">
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#6f42c1' }}>
            📊
          </div>
          <div className="stats-content">
            <div className="stats-number">
              {dashboardData?.systemRating ? parseFloat(dashboardData.systemRating).toFixed(1) : '0.0'}
            </div>
            <div className="stats-label">System Rating</div>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#e83e8c' }}>
            📚
          </div>
          <div className="stats-content">
            <div className="stats-number">{dashboardData?.totalSubjects || 0}</div>
            <div className="stats-label">Active Subjects</div>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#fd7e14' }}>
            📈
          </div>
          <div className="stats-content">
            <div className="stats-number">
              {dashboardData?.participationRate ? `${dashboardData.participationRate}%` : '0%'}
            </div>
            <div className="stats-label">Participation Rate</div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent System Activity</h2>
        </div>
        <div className="card-body">
          {dashboardData?.recentActivity && dashboardData.recentActivity.length > 0 ? (
            <div className="activity-list">
              {dashboardData.recentActivity.map((activity, index) => (
                <div key={index} className="activity-item">
                  <div className="activity-icon">
                    {activity.type === 'feedback' && '📝'}
                    {activity.type === 'user_registration' && '👤'}
                    {activity.type === 'login' && '🔐'}
                    {activity.type === 'system' && '⚙️'}
                  </div>
                  <div className="activity-content">
                    <div className="activity-title">{activity.description}</div>
                    <div className="activity-time">
                      {new Date(activity.timestamp).toLocaleString()}
                    </div>
                  </div>
                  <div className="activity-status">
                    <span className={`status-badge status-${activity.status}`}>
                      {activity.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ textAlign: 'center', color: '#666' }}>
              No recent activity available.
            </p>
          )}
        </div>
      </div>

      {/* Top Performing Faculty */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="card-title">Top Performing Faculty</h2>
            <a href="/admin/reports" className="btn btn-outline">
              View Full Report
            </a>
          </div>
        </div>
        <div className="card-body">
          {dashboardData?.topFaculty && dashboardData.topFaculty.length > 0 ? (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Faculty</th>
                    <th>Department</th>
                    <th>Average Rating</th>
                    <th>Feedback Count</th>
                    <th>Performance</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.topFaculty.map((faculty, index) => (
                    <tr key={faculty.user_id}>
                      <td>
                        <div className="rank-badge">
                          {index + 1}
                          {index === 0 && ' 🥇'}
                          {index === 1 && ' 🥈'}
                          {index === 2 && ' 🥉'}
                        </div>
                      </td>
                      <td>
                        <div>
                          <strong>{faculty.first_name} {faculty.last_name}</strong>
                          <br />
                          <small style={{ color: '#666' }}>{faculty.designation}</small>
                        </div>
                      </td>
                      <td>{faculty.department}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>
                            {parseFloat(faculty.average_rating).toFixed(1)}
                          </span>
                          <div style={{ fontSize: '0.8rem' }}>
                            {renderStarRating(parseFloat(faculty.average_rating))}
                          </div>
                        </div>
                      </td>
                      <td>{faculty.feedback_count}</td>
                      <td>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '20px',
                            fontSize: '0.85rem',
                            fontWeight: 'bold',
                            color: 'white',
                            backgroundColor: getRatingColor(parseFloat(faculty.average_rating))
                          }}
                        >
                          {getRatingLabel(parseFloat(faculty.average_rating))}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ textAlign: 'center', color: '#666' }}>
              No faculty performance data available yet.
            </p>
          )}
        </div>
      </div>

      {/* Department Performance */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Department Performance Overview</h2>
        </div>
        <div className="card-body">
          {dashboardData?.departmentPerformance && dashboardData.departmentPerformance.length > 0 ? (
            <div className="grid grid-2">
              {dashboardData.departmentPerformance.map((dept) => (
                <div key={dept.department} className="department-card">
                  <div className="department-header">
                    <h4 className="department-name">{dept.department}</h4>
                    <div className="department-rating">
                      <span className="rating-value">
                        {parseFloat(dept.average_rating).toFixed(1)}
                      </span>
                      <div className="rating-stars">
                        {renderStarRating(parseFloat(dept.average_rating))}
                      </div>
                    </div>
                  </div>
                  <div className="department-stats">
                    <div className="stat-item">
                      <span className="stat-label">Faculty:</span>
                      <span className="stat-value">{dept.faculty_count}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Students:</span>
                      <span className="stat-value">{dept.student_count}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Feedback:</span>
                      <span className="stat-value">{dept.feedback_count}</span>
                    </div>
                  </div>
                  <div className="department-performance">
                    <div className="performance-bar">
                      <div 
                        className="performance-fill"
                        style={{ 
                          width: `${(parseFloat(dept.average_rating) / 5) * 100}%`,
                          backgroundColor: getRatingColor(parseFloat(dept.average_rating))
                        }}
                      ></div>
                    </div>
                    <span 
                      className="performance-label"
                      style={{ color: getRatingColor(parseFloat(dept.average_rating)) }}
                    >
                      {getRatingLabel(parseFloat(dept.average_rating))}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ textAlign: 'center', color: '#666' }}>
              No department performance data available yet.
            </p>
          )}
        </div>
      </div>

      {/* System Health */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">System Health & Statistics</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-4">
            <div className="health-metric">
              <div className="metric-icon" style={{ color: '#28a745' }}>
                ✅
              </div>
              <div className="metric-content">
                <div className="metric-value">
                  {dashboardData?.systemHealth?.uptime || '99.9%'}
                </div>
                <div className="metric-label">System Uptime</div>
              </div>
            </div>
            <div className="health-metric">
              <div className="metric-icon" style={{ color: '#007bff' }}>
                📊
              </div>
              <div className="metric-content">
                <div className="metric-value">
                  {dashboardData?.systemHealth?.responseTime || '< 200ms'}
                </div>
                <div className="metric-label">Avg Response Time</div>
              </div>
            </div>
            <div className="health-metric">
              <div className="metric-icon" style={{ color: '#ffc107' }}>
                💾
              </div>
              <div className="metric-content">
                <div className="metric-value">
                  {dashboardData?.systemHealth?.storageUsed || '45%'}
                </div>
                <div className="metric-label">Storage Used</div>
              </div>
            </div>
            <div className="health-metric">
              <div className="metric-icon" style={{ color: '#17a2b8' }}>
                🔄
              </div>
              <div className="metric-content">
                <div className="metric-value">
                  {dashboardData?.systemHealth?.lastBackup || 'Today'}
                </div>
                <div className="metric-label">Last Backup</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Quick Actions</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-4">
            <a href="/admin/users" className="action-card">
              <div className="action-icon">👥</div>
              <div className="action-title">Manage Users</div>
              <div className="action-description">
                Add, edit, or remove users
              </div>
            </a>
            <a href="/admin/reports" className="action-card">
              <div className="action-icon">📊</div>
              <div className="action-title">Generate Reports</div>
              <div className="action-description">
                Create detailed analytics reports
              </div>
            </a>
            <a href="/admin/system-logs" className="action-card">
              <div className="action-icon">📋</div>
              <div className="action-title">System Logs</div>
              <div className="action-description">
                View system activity logs
              </div>
            </a>
            <a href="/admin/settings" className="action-card">
              <div className="action-icon">⚙️</div>
              <div className="action-title">System Settings</div>
              <div className="action-description">
                Configure system parameters
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* Alerts & Notifications */}
      {dashboardData?.alerts && dashboardData.alerts.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">System Alerts</h2>
          </div>
          <div className="card-body">
            <div className="alerts-list">
              {dashboardData.alerts.map((alert, index) => (
                <div key={index} className={`alert alert-${alert.type}`}>
                  <div className="alert-icon">
                    {alert.type === 'warning' && '⚠️'}
                    {alert.type === 'error' && '❌'}
                    {alert.type === 'info' && 'ℹ️'}
                    {alert.type === 'success' && '✅'}
                  </div>
                  <div className="alert-content">
                    <div className="alert-title">{alert.title}</div>
                    <div className="alert-message">{alert.message}</div>
                    <div className="alert-time">
                      {new Date(alert.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
