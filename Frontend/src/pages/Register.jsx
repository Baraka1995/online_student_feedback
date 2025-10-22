import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    firstName: '',
    lastName: '',
    phone: '',
    // Student fields
    studentId: '',
    department: '',
    yearOfStudy: 1,
    semester: 1,
    // Faculty fields
    facultyId: '',
    designation: '',
    specialization: '',
    isHod: false
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState([]);
  const [message, setMessage] = useState('');

  const { register, isAuthenticated, getDashboardRoute } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user.role) {
        navigate(getDashboardRoute(user.role), { replace: true });
      }
    }
  }, [isAuthenticated, navigate, getDashboardRoute]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear errors when user starts typing
    if (errors.length > 0) setErrors([]);
    if (message) setMessage('');
  };

  const validateForm = () => {
    const newErrors = [];

    // Basic validation
    if (!formData.username.trim()) newErrors.push('Username is required');
    if (!formData.email.trim()) newErrors.push('Email is required');
    if (!formData.password) newErrors.push('Password is required');
    if (formData.password !== formData.confirmPassword) {
      newErrors.push('Passwords do not match');
    }
    if (!formData.firstName.trim()) newErrors.push('First name is required');
    if (!formData.lastName.trim()) newErrors.push('Last name is required');

    // Role-specific validation
    if (formData.role === 'student') {
      if (!formData.studentId.trim()) newErrors.push('Student ID is required');
      if (!formData.department.trim()) newErrors.push('Department is required');
    } else if (formData.role === 'faculty') {
      if (!formData.facultyId.trim()) newErrors.push('Faculty ID is required');
      if (!formData.designation.trim()) newErrors.push('Designation is required');
      if (!formData.department.trim()) newErrors.push('Department is required');
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors([]);
    setMessage('');

    // Validate form
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      setLoading(false);
      return;
    }

    try {
      const result = await register(formData);
      
      if (result.success) {
        setMessage('Registration successful! Redirecting...');
        setTimeout(() => {
          navigate(getDashboardRoute(result.user.role), { replace: true });
        }, 1500);
      } else {
        if (result.errors && result.errors.length > 0) {
          setErrors(result.errors.map(err => err.msg || err.message || err));
        } else {
          setErrors([result.message || 'Registration failed']);
        }
      }
    } catch (err) {
      setErrors(['An unexpected error occurred. Please try again.']);
    } finally {
      setLoading(false);
    }
  };

  const departments = [
    'Computer Science and ICT',
    'Information Technology',
    'Software Engineering',
    'Hospitality Management',
    'Artificial Intelligence and Robotics',
    'Electrical Engineering',
    'Business Administration',
    'Cosmology',
    'Journalism, Media and Mass Communication',
    'CyberSecurity'
  ];

  return (
    <div className="container">
      <div className="form">
        <div className="card">
          <div className="card-header">
            <h1 className="card-title">Create Your Account</h1>
            <p className="page-subtitle">Join the Student Feedback Management System</p>
          </div>
          
          <div className="card-body">
            {message && (
              <div className="alert alert-success">
                {message}
              </div>
            )}

            {errors.length > 0 && (
              <div className="alert alert-error">
                <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                  {errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Role Selection */}
              <div className="form-group">
                <label htmlFor="role" className="form-label">
                  I am a *
                </label>
                <select
                  id="role"
                  name="role"
                  className="form-select"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >
                  <option value="student">Student</option>
                  <option value="faculty">Faculty</option>
                </select>
              </div>

              {/* Basic Information */}
              <div className="grid grid-2">
                <div className="form-group">
                  <label htmlFor="firstName" className="form-label">
                    First Name *
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    className="form-control"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="lastName" className="form-label">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    className="form-control"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="username" className="form-label">
                  Username *
                </label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  className="form-control"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Choose a unique username"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="form-control"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your.email@example.com"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone" className="form-label">
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  className="form-control"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Optional"
                />
              </div>

              {/* Password Fields */}
              <div className="grid grid-2">
                <div className="form-group">
                  <label htmlFor="password" className="form-label">
                    Password *
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    className="form-control"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="At least 6 characters"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword" className="form-label">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    className="form-control"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    required
                  />
                </div>
              </div>

              {/* Role-specific fields */}
              {formData.role === 'student' && (
                <>
                  <div className="form-group">
                    <label htmlFor="studentId" className="form-label">
                      Student ID *
                    </label>
                    <input
                      type="text"
                      id="studentId"
                      name="studentId"
                      className="form-control"
                      value={formData.studentId}
                      onChange={handleChange}
                      placeholder="e.g., ST2024001"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="department" className="form-label">
                      Department *
                    </label>
                    <select
                      id="department"
                      name="department"
                      className="form-select"
                      value={formData.department}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Department</option>
                      {departments.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-2">
                    <div className="form-group">
                      <label htmlFor="yearOfStudy" className="form-label">
                        Year of Study *
                      </label>
                      <select
                        id="yearOfStudy"
                        name="yearOfStudy"
                        className="form-select"
                        value={formData.yearOfStudy}
                        onChange={handleChange}
                        required
                      >
                        {[1, 2, 3, 4, 5, 6].map(year => (
                          <option key={year} value={year}>Year {year}</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="semester" className="form-label">
                        Current Semester *
                      </label>
                      <select
                        id="semester"
                        name="semester"
                        className="form-select"
                        value={formData.semester}
                        onChange={handleChange}
                        required
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                          <option key={sem} value={sem}>Semester {sem}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {formData.role === 'faculty' && (
                <>
                  <div className="form-group">
                    <label htmlFor="facultyId" className="form-label">
                      Faculty ID *
                    </label>
                    <input
                      type="text"
                      id="facultyId"
                      name="facultyId"
                      className="form-control"
                      value={formData.facultyId}
                      onChange={handleChange}
                      placeholder="e.g., FAC2024001"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="department" className="form-label">
                      Department *
                    </label>
                    <select
                      id="department"
                      name="department"
                      className="form-select"
                      value={formData.department}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Department</option>
                      {departments.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="designation" className="form-label">
                      Designation *
                    </label>
                    <select
                      id="designation"
                      name="designation"
                      className="form-select"
                      value={formData.designation}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Designation</option>
                      <option value="Assistant Professor">Assistant Professor</option>
                      <option value="Associate Professor">Associate Professor</option>
                      <option value="Professor">Professor</option>
                      <option value="Lecturer">Lecturer</option>
                      <option value="Senior Lecturer">Senior Lecturer</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="specialization" className="form-label">
                      Specialization
                    </label>
                    <input
                      type="text"
                      id="specialization"
                      name="specialization"
                      className="form-control"
                      value={formData.specialization}
                      onChange={handleChange}
                      placeholder="e.g., Machine Learning, Database Systems"
                    />
                  </div>

                  <div className="form-group">
                    <div className="rating-option">
                      <input
                        type="checkbox"
                        id="isHod"
                        name="isHod"
                        checked={formData.isHod}
                        onChange={handleChange}
                      />
                      <label htmlFor="isHod" className="form-label">
                        I am the Head of Department (HOD)
                      </label>
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-block btn-lg"
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
              <p>
                Already have an account?{' '}
                <Link to="/login" style={{ color: '#007bff', textDecoration: 'none' }}>
                  Sign in here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
