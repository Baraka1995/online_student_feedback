import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const FacultyAnalytics = () => {
  const { user } = useAuth();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedPeriod, setSelectedPeriod] = useState('current');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAnalyticsData();
  }, [selectedSubject, selectedPeriod]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      const params = {
        subject: selectedSubject !== 'all' ? selectedSubject : undefined,
        period: selectedPeriod
      };
      const response = await axios.get('/api/faculty/analytics', { params });
      setAnalyticsData(response.data.data);
    } catch (err) {
      console.error('Error loading analytics data:', err);
      setError('Failed to load analytics data. Please try again.');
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
        <p>Loading analytics...</p>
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
        <h1 className="page-title">Faculty Analytics</h1>
        <p className="page-subtitle">
          Detailed feedback analysis and performance insights
        </p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="card-body">
          <div className="grid grid-2">
            <div className="form-group">
              <label htmlFor="subject-filter">Filter by Subject:</label>
              <select
                id="subject-filter"
                className="form-control"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
              >
                <option value="all">All Subjects</option>
                {analyticsData?.subjects?.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.subject_code} - {subject.subject_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="period-filter">Time Period:</label>
              <select
                id="period-filter"
                className="form-control"
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
              >
                <option value="current">Current Academic Year</option>
                <option value="last">Last Academic Year</option>
                <option value="all">All Time</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Statistics */}
      <div className="grid grid-4">
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#007bff' }}>
            📊
          </div>
          <div className="stats-content">
            <div className="stats-number">
              {analyticsData?.overallRating ? parseFloat(analyticsData.overallRating).toFixed(1) : '0.0'}
            </div>
            <div className="stats-label">Overall Rating</div>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#28a745' }}>
            📝
          </div>
          <div className="stats-content">
            <div className="stats-number">{analyticsData?.totalFeedbacks || 0}</div>
            <div className="stats-label">Total Feedback</div>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#ffc107' }}>
            👥
          </div>
          <div className="stats-content">
            <div className="stats-number">{analyticsData?.totalStudents || 0}</div>
            <div className="stats-label">Students Evaluated</div>
          </div>
        </div>
        <div className="stats-card">
          <div className="stats-icon" style={{ backgroundColor: '#17a2b8' }}>
            📚
          </div>
          <div className="stats-content">
            <div className="stats-number">{analyticsData?.totalSubjects || 0}</div>
            <div className="stats-label">Subjects Taught</div>
          </div>
        </div>
      </div>

      {/* Rating Distribution */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Rating Distribution</h2>
        </div>
        <div className="card-body">
          {analyticsData?.ratingDistribution ? (
            <div className="rating-distribution">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count = analyticsData.ratingDistribution[rating] || 0;
                const percentage = analyticsData.totalFeedbacks > 0 
                  ? (count / analyticsData.totalFeedbacks) * 100 
                  : 0;
                
                return (
                  <div key={rating} className="rating-bar-item">
                    <div className="rating-label">
                      <span className="rating-stars">
                        {Array(rating).fill().map((_, i) => (
                          <span key={i} className="star star-filled">★</span>
                        ))}
                      </span>
                      <span className="rating-text">
                        {rating} Star{rating !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="rating-bar">
                      <div 
                        className="rating-bar-fill"
                        style={{ 
                          width: `${percentage}%`,
                          backgroundColor: getRatingColor(rating)
                        }}
                      ></div>
                    </div>
                    <div className="rating-count">
                      {count} ({percentage.toFixed(1)}%)
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={{ textAlign: 'center', color: '#666' }}>
              No rating distribution data available.
            </p>
          )}
        </div>
      </div>

      {/* Question-wise Analysis */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Question-wise Performance</h2>
        </div>
        <div className="card-body">
          {analyticsData?.questionAnalysis && analyticsData.questionAnalysis.length > 0 ? (
            <div className="question-analysis">
              {analyticsData.questionAnalysis.map((question) => (
                <div key={question.question_id} className="question-item">
                  <div className="question-header">
                    <h4 className="question-text">{question.question_text}</h4>
                    <div className="question-rating">
                      <span className="rating-value">
                        {parseFloat(question.average_rating).toFixed(1)}
                      </span>
                      <div className="rating-stars">
                        {renderStarRating(parseFloat(question.average_rating))}
                      </div>
                    </div>
                  </div>
                  <div className="question-stats">
                    <div className="question-bar">
                      <div 
                        className="question-bar-fill"
                        style={{ 
                          width: `${(parseFloat(question.average_rating) / 5) * 100}%`,
                          backgroundColor: getRatingColor(parseFloat(question.average_rating))
                        }}
                      ></div>
                    </div>
                    <div className="question-details">
                      <span className="response-count">
                        {question.response_count} responses
                      </span>
                      <span 
                        className="performance-label"
                        style={{ color: getRatingColor(parseFloat(question.average_rating)) }}
                      >
                        {getRatingLabel(parseFloat(question.average_rating))}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ textAlign: 'center', color: '#666' }}>
              No question analysis data available.
            </p>
          )}
        </div>
      </div>

      {/* Subject-wise Performance */}
      {selectedSubject === 'all' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Subject-wise Performance Comparison</h2>
          </div>
          <div className="card-body">
            {analyticsData?.subjectComparison && analyticsData.subjectComparison.length > 0 ? (
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Feedback Count</th>
                      <th>Average Rating</th>
                      <th>Performance</th>
                      <th>Strongest Area</th>
                      <th>Improvement Area</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analyticsData.subjectComparison.map((subject) => (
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
                            <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>
                              {parseFloat(subject.average_rating).toFixed(1)}
                            </span>
                            <div style={{ fontSize: '0.8rem' }}>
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
                          <small style={{ color: '#28a745' }}>
                            {subject.strongest_area || 'Teaching Quality'}
                          </small>
                        </td>
                        <td>
                          <small style={{ color: '#dc3545' }}>
                            {subject.improvement_area || 'Student Interaction'}
                          </small>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: '#666' }}>
                No subject comparison data available.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Recent Comments */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Student Comments</h2>
        </div>
        <div className="card-body">
          {analyticsData?.recentComments && analyticsData.recentComments.length > 0 ? (
            <div className="comments-list">
              {analyticsData.recentComments.map((comment, index) => (
                <div key={index} className="comment-item">
                  <div className="comment-header">
                    <div className="comment-subject">
                      <strong>{comment.subject_code}</strong> - {comment.subject_name}
                    </div>
                    <div className="comment-date">
                      {new Date(comment.submission_date).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="comment-rating">
                    <span className="rating-value">
                      {parseFloat(comment.average_rating).toFixed(1)}
                    </span>
                    <div className="rating-stars">
                      {renderStarRating(parseFloat(comment.average_rating))}
                    </div>
                  </div>
                  <div className="comment-text">
                    <em>"{comment.comments}"</em>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p style={{ color: '#666' }}>No recent comments available.</p>
            </div>
          )}
        </div>
      </div>

      {/* Export Options */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Export Reports</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-3">
            <button className="btn btn-outline">
              📊 Export Analytics Report
            </button>
            <button className="btn btn-outline">
              📈 Export Performance Chart
            </button>
            <button className="btn btn-outline">
              💬 Export Comments Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FacultyAnalytics;
