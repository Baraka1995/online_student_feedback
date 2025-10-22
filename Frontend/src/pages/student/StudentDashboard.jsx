import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

const StudentDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/student/dashboard');
      setDashboardData(response.data.data);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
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

  const { student, stats } = dashboardData || {};

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">
          Welcome back, {student?.first_name}!
        </h1>
        <p className="page-subtitle">
          {student?.department} • Year {student?.year_of_study} • Semester {student?.semester}
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-3">
        <div className="stats-card">
          <div className="stats-number">{stats?.total_feedback_submitted || 0}</div>
          <div className="stats-label">Feedback Submitted</div>
        </div>
        
        <div className="stats-card">
          <div className="stats-number">{stats?.faculty_evaluated || 0}</div>
          <div className="stats-label">Faculty Evaluated</div>
        </div>
        
        <div className="stats-card">
          <div className="stats-number">{stats?.total_faculty_available || 0}</div>
          <div className="stats-label">Faculty Available</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Give Feedback</h2>
          </div>
          <div className="card-body">
            <p style={{ marginBottom: '1.5rem', color: '#666' }}>
              Provide anonymous feedback for your faculty members to help improve the quality of education.
            </p>
            <Link to="/student/feedback" className="btn btn-primary">
              Start Feedback Form
            </Link>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Feedback History</h2>
          </div>
          <div className="card-body">
            <p style={{ marginBottom: '1.5rem', color: '#666' }}>
              View your previously submitted feedback and track your contributions.
            </p>
            <Link to="/student/history" className="btn btn-outline">
              View History
            </Link>
          </div>
        </div>
      </div>

      {/* Student Information */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Your Information</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-2">
            <div>
              <h4 style={{ marginBottom: '0.5rem', color: '#333' }}>Personal Details</h4>
              <p><strong>Student ID:</strong> {student?.student_id}</p>
              <p><strong>Name:</strong> {student?.first_name} {student?.last_name}</p>
              <p><strong>Email:</strong> {student?.email}</p>
            </div>
            <div>
              <h4 style={{ marginBottom: '0.5rem', color: '#333' }}>Academic Details</h4>
              <p><strong>Department:</strong> {student?.department}</p>
              <p><strong>Year of Study:</strong> {student?.year_of_study}</p>
              <p><strong>Current Semester:</strong> {student?.semester}</p>
            </div>
          </div>
          <div style={{ marginTop: '1.5rem' }}>
            <Link to="/profile" className="btn btn-secondary">
              Update Profile
            </Link>
          </div>
        </div>
      </div>

      {/* Feedback Guidelines */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Feedback Guidelines</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-2">
            <div>
              <h4 style={{ marginBottom: '1rem', color: '#333' }}>How to Give Effective Feedback</h4>
              <ul style={{ paddingLeft: '1.2rem', lineHeight: '1.8' }}>
                <li>Be honest and constructive in your responses</li>
                <li>Focus on specific teaching methods and course content</li>
                <li>Provide suggestions for improvement when possible</li>
                <li>Rate based on the entire semester experience</li>
              </ul>
            </div>
            <div>
              <h4 style={{ marginBottom: '1rem', color: '#333' }}>Important Notes</h4>
              <ul style={{ paddingLeft: '1.2rem', lineHeight: '1.8' }}>
                <li>All feedback is completely anonymous</li>
                <li>You can only submit feedback once per faculty per subject</li>
                <li>Feedback helps faculty improve their teaching methods</li>
                <li>Your responses contribute to educational quality</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      {stats && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Feedback Progress</h2>
          </div>
          <div className="card-body">
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '0.5rem'
              }}>
                <span>Feedback Completion</span>
                <span>
                  {stats.faculty_evaluated} / {stats.total_faculty_available} Faculty
                </span>
              </div>
              <div style={{
                width: '100%',
                height: '10px',
                backgroundColor: '#e9ecef',
                borderRadius: '5px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${stats.total_faculty_available > 0 ? (stats.faculty_evaluated / stats.total_faculty_available) * 100 : 0}%`,
                  height: '100%',
                  backgroundColor: '#28a745',
                  transition: 'width 0.3s ease'
                }}></div>
              </div>
            </div>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              {stats.total_faculty_available - stats.faculty_evaluated > 0 
                ? `You have ${stats.total_faculty_available - stats.faculty_evaluated} more faculty members to evaluate.`
                : 'Great! You have provided feedback for all available faculty members.'
              }
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
