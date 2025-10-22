const express = require('express');
const { body } = require('express-validator');
const { authenticateToken, logAction } = require('../middleware/auth');
const {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword
} = require('../controllers/authController');

const router = express.Router();

// Validation rules
const registerValidation = [
  body('username')
    .isLength({ min: 3, max: 50 })
    .withMessage('Username must be between 3 and 50 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
    
  
  body('role')
    .isIn(['student', 'faculty'])
    .withMessage('Role must be either student or faculty'),
  
  body('firstName')
    .isLength({ min: 1, max: 50 })
    .withMessage('First name is required and must be less than 50 characters')
    .trim(),
  
  body('lastName')
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name is required and must be less than 50 characters')
    .trim(),
  
  body('phone')
    .optional()
    .isLength({ max: 20 })
    .withMessage('Phone number must be less than 20 characters'),

  // Student-specific validations
  body('studentId')
    .if(body('role').equals('student'))
    .notEmpty()
    .withMessage('Student ID is required for student role')
    .isLength({ max: 20 })
    .withMessage('Student ID must be less than 20 characters'),
  
  body('department')
    .if(body('role').equals('student'))
    .notEmpty()
    .withMessage('Department is required for student role'),
  
  body('yearOfStudy')
    .if(body('role').equals('student'))
    .isInt({ min: 1, max: 6 })
    .withMessage('Year of study must be between 1 and 6'),
  
  body('semester')
    .if(body('role').equals('student'))
    .isInt({ min: 1, max: 8 })
    .withMessage('Semester must be between 1 and 8'),

  // Faculty-specific validations
  body('facultyId')
    .if(body('role').equals('faculty'))
    .notEmpty()
    .withMessage('Faculty ID is required for faculty role')
    .isLength({ max: 20 })
    .withMessage('Faculty ID must be less than 20 characters'),
  
  body('designation')
    .if(body('role').equals('faculty'))
    .notEmpty()
    .withMessage('Designation is required for faculty role')
];

const loginValidation = [
  body('username')
    .notEmpty()
    .withMessage('Username or email is required'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

const updateProfileValidation = [
  body('firstName')
    .isLength({ min: 1, max: 50 })
    .withMessage('First name is required and must be less than 50 characters')
    .trim(),
  
  body('lastName')
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name is required and must be less than 50 characters')
    .trim(),
  
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  body('phone')
    .optional()
    .isLength({ max: 20 })
    .withMessage('Phone number must be less than 20 characters')
];

const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
    
  
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Password confirmation does not match new password');
      }
      return true;
    })
];

// Routes
router.post('/register', registerValidation, logAction('USER_REGISTER'), register);
router.post('/login', loginValidation, logAction('USER_LOGIN'), login);
router.get('/profile', authenticateToken, getProfile);
router.put('/profile', authenticateToken, updateProfileValidation, logAction('PROFILE_UPDATE'), updateProfile);
router.put('/change-password', authenticateToken, changePasswordValidation, logAction('PASSWORD_CHANGE'), changePassword);

// Logout (client-side token removal, but log the action)
router.post('/logout', authenticateToken, logAction('USER_LOGOUT'), (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

module.exports = router;
