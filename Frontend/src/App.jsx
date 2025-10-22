import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/student/StudentDashboard';
import FeedbackForm from './pages/student/FeedbackForm';
import FeedbackHistory from './pages/student/FeedbackHistory';
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import FacultyAnalytics from './pages/faculty/FacultyAnalytics';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import SystemLogs from './pages/admin/SystemLogs';
import Profile from './pages/Profile';
import './styles/App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Student routes */}
              <Route path="/student/dashboard" element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentDashboard />
                </ProtectedRoute>
              } />
              <Route path="/student/feedback" element={
                <ProtectedRoute allowedRoles={['student']}>
                  <FeedbackForm />
                </ProtectedRoute>
              } />
              <Route path="/student/history" element={
                <ProtectedRoute allowedRoles={['student']}>
                  <FeedbackHistory />
                </ProtectedRoute>
              } />
              
              {/* Faculty routes */}
              <Route path="/faculty/dashboard" element={
                <ProtectedRoute allowedRoles={['faculty']}>
                  <FacultyDashboard />
                </ProtectedRoute>
              } />
              <Route path="/faculty/analytics" element={
                <ProtectedRoute allowedRoles={['faculty']}>
                  <FacultyAnalytics />
                </ProtectedRoute>
              } />
              
              {/* Admin routes */}
              <Route path="/admin/dashboard" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/admin/users" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <UserManagement />
                </ProtectedRoute>
              } />
              <Route path="/admin/logs" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <SystemLogs />
                </ProtectedRoute>
              } />
              
              {/* Common routes */}
              <Route path="/profile" element={
                <ProtectedRoute allowedRoles={['student', 'faculty', 'admin']}>
                  <Profile />
                </ProtectedRoute>
              } />
              
              {/* Default redirect */}
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
