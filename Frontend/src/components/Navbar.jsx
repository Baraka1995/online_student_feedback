import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getNavLinks = () => {
    if (!isAuthenticated) return [];

    switch (user?.role) {
      case 'student':
        return [
          { path: '/student/dashboard', label: 'Dashboard' },
          { path: '/student/feedback', label: 'Give Feedback' },
          { path: '/student/history', label: 'History' },
          { path: '/profile', label: 'Profile' }
        ];
      case 'faculty':
        return [
          { path: '/faculty/dashboard', label: 'Dashboard' },
          { path: '/faculty/analytics', label: 'Analytics' },
          { path: '/profile', label: 'Profile' }
        ];
      case 'admin':
        return [
          { path: '/admin/dashboard', label: 'Dashboard' },
          { path: '/admin/users', label: 'Users' },
          { path: '/admin/logs', label: 'Logs' },
          { path: '/profile', label: 'Profile' }
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  if (!isAuthenticated) {
    return (
      <nav className="navbar">
        <Link to="/" className="navbar-brand">
          Student Feedback System
        </Link>
        <div className="navbar-nav">
          {location.pathname !== '/login' && (
            <Link to="/login">Login</Link>
          )}
          {location.pathname !== '/register' && (
            <Link to="/register">Register</Link>
          )}
        </div>
      </nav>
    );
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        Student Feedback System
      </Link>
      
      <div className="navbar-nav">
        {navLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={location.pathname === link.path ? 'active' : ''}
          >
            {link.label}
          </Link>
        ))}
      </div>

      <div className="navbar-user">
        <div className="user-info">
          <div className="user-name">
            {user.firstName} {user.lastName}
          </div>
          <div className="user-role">{user.role}</div>
        </div>
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
