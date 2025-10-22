const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const router = express.Router();

// Get faculty dashboard data
const getFacultyDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get faculty info
    const facultyInfo = await prisma.faculty.findFirst({
      where: { user_id: userId },
      select: {
        faculty_id: true,
        department: true,
        designation: true,
        specialization: true,
        is_hod: true,
        user: {
          select: {
            first_name: true,
            last_name: true,
            email: true
          }
        }
      }
    });

    if (!facultyInfo) {
      return res.status(404).json({
        success: false,
        message: 'Faculty information not found'
      });
    }

    // Get feedback statistics
    const [feedbackStats] = await prisma.$queryRaw`
      SELECT 
        COUNT(DISTINCT fs.id) as total_feedback_received,
        COUNT(DISTINCT fs.subject_id) as subjects_taught,
        AVG(fr.rating) as overall_average_rating,
        COUNT(DISTINCT fs.student_id) as students_evaluated
      FROM feedback_submissions fs
      JOIN feedback_responses fr ON fs.id = fr.submission_id
      JOIN faculty f ON fs.faculty_id = f.id
      WHERE f.user_id = ${userId} AND fs.academic_year = '2024-25'
    `;

    // Get recent feedback summary
    const recentFeedback = await prisma.$queryRaw`
      SELECT 
        sub.subject_name,
        sub.subject_code,
        COUNT(fs.id) as submission_count,
        AVG(fr.rating) as average_rating,
        MAX(fs.submission_date) as last_submission
      FROM feedback_submissions fs
      JOIN feedback_responses fr ON fs.id = fr.submission_id
      JOIN faculty f ON fs.faculty_id = f.id
      JOIN subjects sub ON fs.subject_id = sub.id
      WHERE f.user_id = ${userId} AND fs.academic_year = '2024-25'
      GROUP BY sub.id
      ORDER BY last_submission DESC
      LIMIT 5
    `;

    res.json({
      success: true,
      data: {
        faculty: {
          ...facultyInfo,
          ...facultyInfo.user
        },
        stats: feedbackStats,
        recentFeedback
      }
    });

  } catch (error) {
    console.error('Get faculty dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data',
      error: error.message
    });
  }
};

// Get subjects taught by faculty
const getSubjectsTaught = async (req, res) => {
  try {
    const userId = req.user.id;
    const { academicYear = '2024-25' } = req.query;

    const subjects = await prisma.$queryRaw`
      SELECT 
        s.id,
        s.subject_code,
        s.subject_name,
        s.department,
        s.semester,
        s.credits,
        COUNT(DISTINCT fs.id) as feedback_count,
        AVG(fr.rating) as average_rating
      FROM subjects s
      JOIN faculty_subjects fs_map ON s.id = fs_map.subject_id
      JOIN faculty f ON fs_map.faculty_id = f.id
      LEFT JOIN feedback_submissions fs ON (s.id = fs.subject_id AND f.id = fs.faculty_id AND fs.academic_year = ${academicYear})
      LEFT JOIN feedback_responses fr ON fs.id = fr.submission_id
      WHERE f.user_id = ${userId} AND fs_map.academic_year = ${academicYear}
      GROUP BY s.id
      ORDER BY s.subject_name
    `;

    res.json({
      success: true,
      data: { subjects }
    });

  } catch (error) {
    console.error('Get subjects taught error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get subjects taught',
      error: error.message
    });
  }
};

// Routes
router.get('/dashboard', authenticateToken, authorizeRoles('faculty'), getFacultyDashboard);
router.get('/subjects', authenticateToken, authorizeRoles('faculty'), getSubjectsTaught);

module.exports = router;