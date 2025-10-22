const express = require('express');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

/**
 * Get student dashboard data.
 * Retrieves student information and feedback statistics.
 */
const getStudentDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get student info
    const student = await prisma.student.findFirst({
      where: { user_id: userId },
      select: {
        student_id: true,
        department: true,
        year_of_study: true,
        semester: true,
        user: {
          select: {
            first_name: true,
            last_name: true,
            email: true
          }
        }
      }
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student information not found'
      });
    }

    // Get feedback statistics
    const [feedbackStats] = await prisma.$queryRaw`
      SELECT
        COUNT(*) as total_submissions,
        AVG(fr.rating) as average_rating
      FROM feedback_submission fs
      JOIN feedback_response fr ON fs.id = fr.submission_id
      WHERE fs.user_id = ${userId}
    `;

    res.json({
      success: true,
      data: {
        student: {
          ...student,
          ...student.user
        },
        stats: feedbackStats
      }
    });

  } catch (error) {
    console.error('Get student dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data',
      error: error.message
    });
  }
};

/**
 * Get student's feedback history.
 * Retrieves all feedback submissions made by the student.
 */
const getFeedbackHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { academicYear = '2024-25' } = req.query;

    const feedbackHistory = await prisma.$queryRaw`
      SELECT
        fs.id as submission_id,
        fs.academic_year,
        fs.semester,
        fs.created_at as submission_date,
        f.id as faculty_id,
        u.first_name,
        u.last_name,
        f.designation,
        s.subject_name,
        s.subject_code,
        AVG(fr.rating) as average_rating,
        COUNT(fr.id) as questions_answered
      FROM feedbacksubmission fs
      JOIN faculty f ON fs.faculty_id = f.id
      JOIN user u ON f.user_id = u.id
      JOIN subject s ON fs.subject_id = s.id
      JOIN feedbackresponse fr ON fs.id = fr.submission_id
      WHERE fs.user_id = ${userId} AND fs.academic_year = ${academicYear}
      GROUP BY fs.id, f.id, u.id, s.id
      ORDER BY fs.created_at DESC;
    `;

    // Serialize BigInt fields for JSON response
    const serializedHistory = feedbackHistory.map(item => ({
      ...item,
      submission_id: item.submission_id.toString(),
      faculty_id: item.faculty_id.toString(),
      questions_answered: Number(item.questions_answered)
    }));

    res.json({
      success: true,
      data: { feedbackHistory: serializedHistory }
    });

  } catch (error) {
    console.error('Get feedback history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get feedback history',
      error: error.message
    });
  }
};

// Routes
router.get('/dashboard', authenticateToken, authorizeRoles('student'), getStudentDashboard);
router.get('/feedback-history', authenticateToken, authorizeRoles('student'), getFeedbackHistory);

module.exports = router;
