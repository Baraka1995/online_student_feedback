import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const FacultyDashboard = () => {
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
      const response = await axios.get('/api/faculty/dashboard');
      setDashboardData(response.data.data);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getRatingColor = (rating) => {
    if (rating >= 4.5) return '#28a745'; // Green
    if (rating >= 3.5) return '#ffc107'; // Yellow
    if (rating >= 2.5) return '#fd7e14'; // Orange
    return '#dc3545'; // Red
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
        <h1 className="page-title">Faculty Dashboard</h1>
        <p className="page-subtitle">
          Welcome back, {user?.first_name} {user?.last_name}
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-4">
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#007bff' }}>
            📚
          </div>
          <div className="stats-content">
            <div className="stats-number">{dashboardData?.totalSubjects || 0}</div>
            <div className="stats-label">Subjects Teaching</div>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#28a745' }}>
            📝
          </div>
          <div className="stats-content">
            <div className="stats-number">{dashboardData?.totalFeedbacks || 0}</div>
            <div className="stats-label">Total Feedback</div>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#ffc107' }}>
            ⭐
          </div>
          <div className="stats-content">
            <div className="stats-number">
              {dashboardData?.overallRating ? parseFloat(dashboardData.overallRating).toFixed(1) : '0.0'}
            </div>
            <div className="stats-label">Overall Rating</div>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#17a2b8' }}>
            👥
          </div>
          <div className="stats-content">
            <div className="stats-number">{dashboardData?.totalStudents || 0}</div>
            <div className="stats-label">Students Taught</div>
          </div>
        </div>
      </div>

      {/* Overall Performance */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Overall Performance</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-2">
            <div>
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
                  {renderStarRating(dashboardData?.overallRating || 0)}
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  {dashboardData?.overallRating ? parseFloat(dashboardData.overallRating).toFixed(1) : '0.0'} / 5.0
                </div>
                <div style={{ 
                  fontSize: '1.1rem', 
                  fontWeight: 'bold',
                  color: getRatingColor(dashboardData?.overallRating || 0)
                }}>
                  {getRatingLabel(dashboardData?.overallRating || 0)}
                </div>
              </div>
            </div>
            <div>
              <h4 style={{ marginBottom: '1rem' }}>Performance Breakdown</h4>
              {dashboardData?.performanceBreakdown ? (
                <div className="performance-breakdown">
                  {Object.entries(dashboardData.performanceBreakdown).map(([rating, count]) => (
                    <div key={rating} className="performance-item">
                      <span className="performance-label">
                        {rating} Stars ({getRatingLabel(parseInt(rating))})
                      </span>
                      <div className="performance-bar">
                        <div 
                          className="performance-fill"
                          style={{ 
                            width: `${(count / dashboardData.totalFeedbacks) * 100}%`,
                            backgroundColor: getRatingColor(parseInt(rating))
                          }}
                        ></div>
                      </div>
                      <span className="performance-count">{count}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: '#666' }}>No feedback data available yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Subject-wise Performance */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="card-title">Subject-wise Performance</h2>
            <a href="/faculty/analytics" className="btn btn-outline">
              View Detailed Analytics
            </a>
          </div>
        </div>
        <div className="card-body">
          {dashboardData?.subjectPerformance && dashboardData.subjectPerformance.length > 0 ? (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Feedback Count</th>
                    <th>Average Rating</th>
                    <th>Performance</th>
                    <th>Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.subjectPerformance.map((subject) => (
                    <tr key={subject.subject_id}>
                      <td>
                        <div>
                          <strong>{subject.subject_code}</strong>
                          <br />
                          <small style={{ color: '#666' }}>{subject.subject_name}</small>
                        </div>
                      </td>
                      <td>{subject.feedback_count}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontSize: '1.1rem' }}>
                            {parseFloat(subject.average_rating).toFixed(1)}
                          </span>
                          <div style={{ fontSize: '0.9rem' }}>
                            {renderStarRating(parseFloat(subject.average_rating))}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '20px',
                            fontSize: '0.85rem',
                            fontWeight: 'bold',
                            color: 'white',
                            backgroundColor: getRatingColor(parseFloat(subject.average_rating))
                          }}
                        >
                          {getRatingLabel(parseFloat(subject.average_rating))}
                        </span>
                      </td>
                      <td>
                        <span style={{ color: '#28a745' }}>📈 Stable</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p style={{ color: '#666', marginBottom: '1rem' }}>
                No subject performance data available yet.
              </p>
              <p style={{ color: '#999', fontSize: '0.9rem' }}>
                Performance data will appear once students start submitting feedback.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Feedback */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Feedback Summary</h2>
        </div>
        <div className="card-body">
          {dashboardData?.recentFeedback && dashboardData.recentFeedback.length > 0 ? (
            <div className="recent-feedback-list">
              {dashboardData.recentFeedback.map((feedback, index) => (
                <div key={index} className="feedback-item">
                  <div className="feedback-header">
                    <div>
                      <strong>{feedback.subject_code} - {feedback.subject_name}</strong>
                      <div style={{ fontSize: '0.9rem', color: '#666' }}>
                        {new Date(feedback.submission_date).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="feedback-rating">
                      <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>
                        {parseFloat(feedback.average_rating).toFixed(1)}
                      </span>
                      <div style={{ fontSize: '0.8rem' }}>
                        {renderStarRating(parseFloat(feedback.average_rating))}
                      </div>
                    </div>
                  </div>
                  {feedback.comments && (
                    <div className="feedback-comment">
                      <em>"{feedback.comments}"</em>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p style={{ color: '#666' }}>No recent feedback available.</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Quick Actions</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-3">
            <a href="/faculty/analytics" className="action-card">
              <div className="action-icon">📊</div>
              <div className="action-title">View Analytics</div>
              <div className="action-description">
                Detailed feedback analysis and reports
              </div>
            </a>
            <a href="/profile" className="action-card">
              <div className="action-icon">👤</div>
              <div className="action-title">Update Profile</div>
              <div className="action-description">
                Manage your profile and preferences
              </div>
            </a>
            <a href="/faculty/subjects" className="action-card">
              <div className="action-icon">📚</div>
              <div className="action-title">Manage Subjects</div>
              <div className="action-description">
                View and manage your teaching subjects
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FacultyDashboard;
