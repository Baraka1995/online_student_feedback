import React, { useState, useEffect } from 'react';
import axiosInstance from '../../config/axios';

const FeedbackHistory = () => {
  const [feedbackHistory, setFeedbackHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadFeedbackHistory();
  }, []);

  const loadFeedbackHistory = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/api/student/feedback-history');
      setFeedbackHistory(response.data.data.feedbackHistory);
    } catch (err) {
      console.error('Error loading feedback history:', err);
      setError('Failed to load feedback history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading feedback history...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Feedback History</h1>
        <p className="page-subtitle">
          View all your previously submitted feedback
        </p>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {feedbackHistory.length === 0 ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: '3rem' }}>
            <h3 style={{ color: '#666', marginBottom: '1rem' }}>No Feedback Submitted Yet</h3>
            <p style={{ color: '#999', marginBottom: '2rem' }}>
              You haven't submitted any feedback yet. Start by evaluating your faculty members.
            </p>
            <a href="/student/feedback" className="btn btn-primary">
              Give Feedback
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Summary</h2>
            </div>
            <div className="card-body">
              <div className="grid grid-3">
                <div className="stats-card">
                  <div className="stats-number">{feedbackHistory.length}</div>
                  <div className="stats-label">Total Submissions</div>
                </div>
                <div className="stats-card">
                  <div className="stats-number">
                    {new Set(feedbackHistory.map(f => f.first_name + f.last_name)).size}
                  </div>
                  <div className="stats-label">Faculty Evaluated</div>
                </div>
                <div className="stats-card">
                  <div className="stats-number">
                    {feedbackHistory.length > 0 
                      ? (feedbackHistory.reduce((sum, f) => sum + parseFloat(f.average_rating), 0) / feedbackHistory.length).toFixed(1)
                      : '0.0'
                    }
                  </div>
                  <div className="stats-label">Average Rating Given</div>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Feedback Submissions</h2>
            </div>
            <div className="card-body">
              {feedbackHistory.length > 0 ? (
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Faculty</th>
                        <th>Subject</th>
                        <th>Average Rating</th>
                        <th>Academic Year</th>
                        <th>Submitted On</th>
                      </tr>
                    </thead>
                    <tbody>
                      {feedbackHistory.map((feedback) => (
                        <tr key={feedback.submission_id}>
                          <td>
                            <div>
                              <strong>
                                {feedback.first_name} {feedback.last_name}
                              </strong>
                              <br />
                              <small style={{ color: '#666' }}>
                                {feedback.designation}
                              </small>
                            </div>
                          </td>
                          <td>
                            <div>
                              <strong>{feedback.subject_code}</strong>
                              <br />
                              <small style={{ color: '#666' }}>
                                {feedback.subject_name}
                              </small>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span
                                style={{
                                  display: 'inline-block',
                                  padding: '0.25rem 0.75rem',
                                  borderRadius: '20px',
                                  fontSize: '0.9rem',
                                  fontWeight: 'bold',
                                  color: 'white',
                                  backgroundColor: getRatingColor(parseFloat(feedback.average_rating))
                                }}
                              >
                                {parseFloat(feedback.average_rating).toFixed(1)}
                              </span>
                              <small style={{ color: '#666' }}>
                                {getRatingLabel(parseFloat(feedback.average_rating))}
                              </small>
                            </div>
                          </td>
                          <td>{feedback.academic_year}</td>
                          <td>{formatDate(feedback.submission_date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p style={{ textAlign: 'center', color: '#666', padding: '2rem' }}>
                  No feedback submissions found.
                </p>
              )}
            </div>
          </div>
        </>
      )}

      {/* Information Card */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">About Your Feedback</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-2">
            <div>
              <h4 style={{ marginBottom: '1rem', color: '#333' }}>Privacy & Anonymity</h4>
              <ul style={{ paddingLeft: '1.2rem', lineHeight: '1.8' }}>
                <li>All feedback submissions are completely anonymous</li>
                <li>Faculty cannot see individual student responses</li>
                <li>Only aggregated data is shown to faculty and administrators</li>
                <li>Your identity is never revealed in any reports</li>
              </ul>
            </div>
            <div>
              <h4 style={{ marginBottom: '1rem', color: '#333' }}>Rating Scale</h4>
              <ul style={{ paddingLeft: '1.2rem', lineHeight: '1.8' }}>
                <li><strong>5 - Excellent:</strong> Outstanding performance</li>
                <li><strong>4 - Very Good:</strong> Above average performance</li>
                <li><strong>3 - Good:</strong> Satisfactory performance</li>
                <li><strong>2 - Average:</strong> Needs improvement</li>
                <li><strong>1 - Poor:</strong> Significant improvement needed</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedbackHistory;
