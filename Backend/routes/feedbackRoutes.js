const express = require('express');
const { body } = require('express-validator');
const { authenticateToken, authorizeRoles, logAction } = require('../middleware/auth');
const {
  getFeedbackQuestions,
  getFacultyForFeedback,
  submitFeedback,
  getFacultyFeedbackAnalytics,
  getAdminFeedbackReports
} = require('../controllers/feedbackController');

const router = express.Router();

// Validation for feedback submission
const submitFeedbackValidation = [
  body('facultyId')
    .isInt({ min: 1 })
    .withMessage('Valid faculty ID is required'),
  
  body('subjectId')
    .isInt({ min: 1 })
    .withMessage('Valid subject ID is required'),
  
  body('responses')
    .isArray({ min: 1 })
    .withMessage('At least one response is required'),
  
  body('responses.*.questionId')
    .isInt({ min: 1 })
    .withMessage('Valid question ID is required for each response'),
  
  body('responses.*.rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  
  body('responses.*.comments')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Comments must be less than 500 characters'),
  
  body('academicYear')
    .optional()
    .matches(/^\d{4}-\d{2}$/)
    .withMessage('Academic year must be in format YYYY-YY')
];

// Routes accessible to all authenticated users
router.get('/questions', authenticateToken, getFeedbackQuestions);

// Student-only routes
router.get('/faculty', 
  authenticateToken, 
  authorizeRoles('student'), 
  getFacultyForFeedback
);

router.post('/submit', 
  authenticateToken, 
  authorizeRoles('student'), 
  submitFeedbackValidation,
  logAction('FEEDBACK_SUBMIT', 'feedback_submissions'),
  submitFeedback
);

// Faculty-only routes
router.get('/analytics', 
  authenticateToken, 
  authorizeRoles('faculty'), 
  getFacultyFeedbackAnalytics
);

// Admin-only routes
router.get('/reports', 
  authenticateToken, 
  authorizeRoles('admin'), 
  getAdminFeedbackReports
);

module.exports = router;
