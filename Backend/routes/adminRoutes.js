const express = require('express');
const { body } = require('express-validator');
const { authenticateToken, authorizeRoles, logAction } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const router = express.Router();

// Get admin dashboard data
const getAdminDashboard = async (req, res) => {
  try {
    // Get overall system statistics
    const [systemStats] = await prisma.$queryRawUnsafe(`
      SELECT
        (SELECT COUNT(*) FROM user WHERE role = 'student' AND is_active = TRUE) as total_students,
        (SELECT COUNT(*) FROM user WHERE role = 'faculty' AND is_active = TRUE) as total_faculty,
        (SELECT COUNT(*) FROM feedback_submission WHERE academic_year = '2024-25') as total_feedback_submissions,
        (SELECT COUNT(DISTINCT department) FROM faculty) as total_departments,
        (SELECT AVG(rating) FROM feedback_response fr JOIN feedback_submission fs ON fr.submission_id = fs.id WHERE fs.academic_year = '2024-25') as overall_average_rating
    `);

    // Get department-wise statistics
    const departmentStats = await prisma.$queryRawUnsafe(`
      SELECT
        f.department,
        COUNT(DISTINCT f.id) as faculty_count,
        COUNT(DISTINCT s.id) as student_count,
        COUNT(DISTINCT fs.id) as feedback_count,
        AVG(fr.rating) as average_rating
      FROM faculty f
      LEFT JOIN student s ON f.department = s.department
      LEFT JOIN feedback_submission fs ON f.id = fs.faculty_id AND fs.academic_year = '2024-25'
      LEFT JOIN feedback_response fr ON fs.id = fr.submission_id
      GROUP BY f.department
      ORDER BY f.department
    `);

    // Get recent activity
    const recentActivity = await prisma.$queryRawUnsafe(`
      SELECT
        sl.action,
        sl.created_at,
        u.first_name,
        u.last_name,
        u.role
      FROM systemlog sl
      LEFT JOIN user u ON sl.user_id = u.id
      ORDER BY sl.created_at DESC
      LIMIT 10
    `);

    res.json({
      success: true,
      data: {
        systemStats,
        departmentStats,
        recentActivity
      }
    });

  } catch (error) {
    console.error('Get admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data',
      error: error.message
    });
  }
};

// Get all users with pagination
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, department, search } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = ['u.id > 0'];
    let queryParams = [];

    if (role && ['student', 'faculty', 'admin'].includes(role)) {
      whereConditions.push(`u.role = '${role}'`);
    }

    if (department) {
      if (role === 'student') {
        whereConditions.push(`s.department = '${department}'`);
      } else if (role === 'faculty') {
        whereConditions.push(`f.department = '${department}'`);
      }
    }

    if (search) {
      whereConditions.push(`(u.first_name LIKE '%${search}%' OR u.last_name LIKE '%${search}%' OR u.username LIKE '%${search}%' OR u.email LIKE '%${search}%')`);
    }

    const whereClause = whereConditions.join(' AND ');

    // Get users with role-specific data
    const users = await prisma.$queryRawUnsafe(`
      SELECT
        u.id,
        u.username,
        u.email,
        u.role,
        u.first_name,
        u.last_name,
        u.phone,
        u.is_active,
        u.created_at,
        CASE
          WHEN u.role = 'student' THEN s.student_id
          WHEN u.role = 'faculty' THEN f.faculty_id
          ELSE NULL
        END as role_id,
        CASE
          WHEN u.role = 'student' THEN s.department
          WHEN u.role = 'faculty' THEN f.department
          ELSE NULL
        END as department,
        CASE
          WHEN u.role = 'student' THEN CONCAT('Year ', s.year_of_study, ', Sem ', s.semester)
          WHEN u.role = 'faculty' THEN f.designation
          ELSE NULL
        END as additional_info
      FROM user u
      LEFT JOIN student s ON u.id = s.user_id
      LEFT JOIN faculty f ON u.id = f.user_id
      WHERE ${whereClause}
      ORDER BY u.created_at DESC
      LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}
    `);

    // Get total count
    const [countResult] = await prisma.$queryRawUnsafe(`
      SELECT COUNT(*) as total
      FROM user u
      LEFT JOIN student s ON u.id = s.user_id
      LEFT JOIN faculty f ON u.id = f.user_id
      WHERE ${whereClause}
    `);
    const totalUsers = Number(countResult.total);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: totalUsers,
          totalPages: Math.ceil(totalUsers / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get users',
      error: error.message
    });
  }
};

// Toggle user active status
const toggleUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    await prisma.user.update({
      where: { id: parseInt(userId) },
      data: {
        is_active: isActive,
        updated_at: new Date()
      }
    });

    res.json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`
    });

  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user status',
      error: error.message
    });
  }
};

// Get system logs
const getSystemLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50, action, userId, startDate, endDate } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = ['sl.id > 0'];
    if (action) {
      whereConditions.push(`sl.action LIKE '%${action}%'`);
    }
    if (userId) {
      whereConditions.push(`sl.user_id = ${parseInt(userId)}`);
    }
    if (startDate) {
      whereConditions.push(`sl.created_at >= '${startDate}'`);
    }
    if (endDate) {
      whereConditions.push(`sl.created_at <= '${endDate}'`);
    }
    const whereClause = whereConditions.join(' AND ');

    const logs = await prisma.$queryRawUnsafe(`
      SELECT
        sl.id,
        sl.action,
        sl.ip_address,
        sl.created_at as timestamp,
        CONCAT(u.first_name, ' ', u.last_name) as user_name,
        u.email as user_email,
        sl.details,
        'success' as status
      FROM systemlog sl
      LEFT JOIN user u ON sl.user_id = u.id
      WHERE ${whereClause}
      ORDER BY sl.created_at DESC
      LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}
    `);

    // Get total count
    const [countResult] = await prisma.$queryRawUnsafe(`
      SELECT COUNT(*) as total
      FROM systemlog sl
      WHERE ${whereClause}
    `);
    const totalLogs = Number(countResult.total);

    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: totalLogs,
          totalPages: Math.ceil(totalLogs / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get system logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get system logs',
      error: error.message
    });
  }
};

// Validation for toggle user status
const toggleUserStatusValidation = [
  body('isActive')
    .isBoolean()
    .withMessage('isActive must be a boolean value')
];

// Routes
router.get('/dashboard', authenticateToken, authorizeRoles('admin'), getAdminDashboard);
router.get('/users', authenticateToken, authorizeRoles('admin'), getAllUsers);
router.put('/users/:userId/status', 
  authenticateToken, 
  authorizeRoles('admin'), 
  toggleUserStatusValidation,
  logAction('USER_STATUS_TOGGLE', 'users'),
  toggleUserStatus
);
router.get('/logs', authenticateToken, authorizeRoles('admin'), getSystemLogs);

module.exports = router;