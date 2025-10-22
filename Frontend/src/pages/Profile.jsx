import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [profileData, setProfileData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    student_id: user?.student_id || '',
    course: user?.course || '',
    year: user?.year || '',
    department: user?.department || '',
    designation: user?.designation || '',
    employee_id: user?.employee_id || ''
  });

  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      await updateProfile(profileData);
      setMessage('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    if (passwordData.new_password !== passwordData.confirm_password) {
      setError('New passwords do not match');
      setLoading(false);
      return;
    }

    if (passwordData.new_password.length < 6) {
      setError('New password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      await changePassword(passwordData.current_password, passwordData.new_password);
      setMessage('Password changed successfully!');
      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Profile Management</h1>
        <p className="page-subtitle">
          Manage your account information and settings
        </p>
      </div>

      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {/* Profile Tabs */}
      <div className="card">
        <div className="card-header">
          <div className="tabs">
            <button
              className={`tab ${activeTab === 'profile' ? 'tab-active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              👤 Profile Information
            </button>
            <button
              className={`tab ${activeTab === 'password' ? 'tab-active' : ''}`}
              onClick={() => setActiveTab('password')}
            >
              🔑 Change Password
            </button>
          </div>
        </div>

        <div className="card-body">
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSubmit}>
              <div className="grid grid-2">
                <div className="form-group">
                  <label htmlFor="first_name">First Name *</label>
                  <input
                    type="text"
                    id="first_name"
                    name="first_name"
                    className="form-control"
                    value={profileData.first_name}
                    onChange={handleProfileChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="last_name">Last Name *</label>
                  <input
                    type="text"
                    id="last_name"
                    name="last_name"
                    className="form-control"
                    value={profileData.last_name}
                    onChange={handleProfileChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="form-control"
                  value={profileData.email}
                  onChange={handleProfileChange}
                  required
                />
              </div>

              {/* Student-specific fields */}
              {user?.role === 'student' && (
                <>
                  <div className="grid grid-2">
                    <div className="form-group">
                      <label htmlFor="student_id">Student ID *</label>
                      <input
                        type="text"
                        id="student_id"
                        name="student_id"
                        className="form-control"
                        value={profileData.student_id}
                        onChange={handleProfileChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="course">Course *</label>
                      <input
                        type="text"
                        id="course"
                        name="course"
                        className="form-control"
                        value={profileData.course}
                        onChange={handleProfileChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="year">Year *</label>
                    <select
                      id="year"
                      name="year"
                      className="form-control"
                      value={profileData.year}
                      onChange={handleProfileChange}
                      required
                    >
                      <option value="">Select Year</option>
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                      <option value="4">4th Year</option>
                    </select>
                  </div>
                </>
              )}

              {/* Faculty-specific fields */}
              {user?.role === 'faculty' && (
                <>
                  <div className="grid grid-2">
                    <div className="form-group">
                      <label htmlFor="employee_id">Employee ID *</label>
                      <input
                        type="text"
                        id="employee_id"
                        name="employee_id"
                        className="form-control"
                        value={profileData.employee_id}
                        onChange={handleProfileChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="department">Department *</label>
                      <input
                        type="text"
                        id="department"
                        name="department"
                        className="form-control"
                        value={profileData.department}
                        onChange={handleProfileChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="designation">Designation *</label>
                    <input
                      type="text"
                      id="designation"
                      name="designation"
                      className="form-control"
                      value={profileData.designation}
                      onChange={handleProfileChange}
                      required
                    />
                  </div>
                </>
              )}

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Updating...' : 'Update Profile'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'password' && (
            <form onSubmit={handlePasswordSubmit}>
              <div className="form-group">
                <label htmlFor="current_password">Current Password *</label>
                <input
                  type="password"
                  id="current_password"
                  name="current_password"
                  className="form-control"
                  value={passwordData.current_password}
                  onChange={handlePasswordChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="new_password">New Password *</label>
                <input
                  type="password"
                  id="new_password"
                  name="new_password"
                  className="form-control"
                  value={passwordData.new_password}
                  onChange={handlePasswordChange}
                  required
                  minLength="6"
                />
                <small className="form-help">
                  Password must be at least 6 characters long
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="confirm_password">Confirm New Password *</label>
                <input
                  type="password"
                  id="confirm_password"
                  name="confirm_password"
                  className="form-control"
                  value={passwordData.confirm_password}
                  onChange={handlePasswordChange}
                  required
                />
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Changing...' : 'Change Password'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Account Information */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Account Information</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-2">
            <div className="info-item">
              <div className="info-label">User Role</div>
              <div className="info-value">
                <span className={`role-badge role-${user?.role}`}>
                  {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
                </span>
              </div>
            </div>
            <div className="info-item">
              <div className="info-label">Account Status</div>
              <div className="info-value">
                <span className="status-badge status-active">Active</span>
              </div>
            </div>
            <div className="info-item">
              <div className="info-label">Member Since</div>
              <div className="info-value">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
              </div>
            </div>
            <div className="info-item">
              <div className="info-label">Last Login</div>
              <div className="info-value">
                {user?.last_login ? new Date(user.last_login).toLocaleString() : 'N/A'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security Tips */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Security Tips</h2>
        </div>
        <div className="card-body">
          <div className="security-tips">
            <div className="tip-item">
              <div className="tip-icon">🔒</div>
              <div className="tip-content">
                <h4>Use a Strong Password</h4>
                <p>Choose a password that's at least 8 characters long and includes a mix of letters, numbers, and symbols.</p>
              </div>
            </div>
            <div className="tip-item">
              <div className="tip-icon">🔄</div>
              <div className="tip-content">
                <h4>Change Password Regularly</h4>
                <p>Update your password every 3-6 months to maintain account security.</p>
              </div>
            </div>
            <div className="tip-item">
              <div className="tip-icon">🚫</div>
              <div className="tip-content">
                <h4>Don't Share Your Credentials</h4>
                <p>Never share your login credentials with others. Keep your account information confidential.</p>
              </div>
            </div>
            <div className="tip-item">
              <div className="tip-icon">🖥️</div>
              <div className="tip-content">
                <h4>Log Out from Shared Computers</h4>
                <p>Always log out when using public or shared computers to protect your account.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
