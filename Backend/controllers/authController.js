const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// Register new user
const register = async (req, res) => {
  try {
    console.log('Registration request body:', req.body);
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const {
      username,
      email,
      password,
      role,
      firstName,
      lastName,
      phone,
      // Role-specific fields
      studentId,
      facultyId,
      department,
      yearOfStudy,
      semester,
      designation,
      specialization,
      isHod
    } = req.body;

    // Validate role-specific required fields
    if (role === 'student') {
      if (!studentId || !department || yearOfStudy == null || semester == null) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields for student registration'
        });
      }
    } else if (role === 'faculty') {
      if (!facultyId || !department || !designation) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields for faculty registration'
        });
      }
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          { email }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this username or email already exists'
      });
    }

    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Start transaction
    const result = await prisma.$transaction(async (tx) => {
      // Insert user
      const user = await tx.user.create({
        data: {
          username,
          email,
          password_hash: passwordHash,
          role,
          first_name: firstName,
          last_name: lastName,
          phone
        }
      });

      // Insert role-specific data
      if (role === 'student') {
        await tx.student.create({
          data: {
            user_id: user.id,
            student_id: studentId,
            department,
            year_of_study: yearOfStudy,
            semester
          }
        });
      } else if (role === 'faculty') {
        await tx.faculty.create({
          data: {
            user_id: user.id,
            faculty_id: facultyId,
            department,
            designation,
            specialization: specialization || null,
            is_hod: isHod || false
          }
        });
      }

      return user;
    });

    // Generate token
    const token = generateToken(result.id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: result.id,
          username,
          email,
          role,
          firstName,
          lastName
        },
        token
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    console.error(error.stack);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { username, password } = req.body;

    // Get user from database
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          { email: username }
        ]
      }
    });

    console.log('Login attempt for username/email:', username);
    console.log('User found in DB:', user ? { id: user.id, username: user.username, email: user.email, role: user.role, is_active: user.is_active } : 'No user found');

    if (!user) {
      console.log('No user found with provided credentials');
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    if (!user.is_active) {
      console.log('User account is deactivated');
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    console.log('Password verification result:', isPasswordValid);
    if (!isPasswordValid) {
      console.log('Invalid password provided');
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = generateToken(user.id);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          firstName: user.first_name,
          lastName: user.last_name
        },
        token
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

// Get current user profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    let user;
    if (role === 'student') {
      user = await prisma.user.findUnique({
        where: { id: userId },
        include: { student: true }
      });
    } else if (role === 'faculty') {
      user = await prisma.user.findUnique({
        where: { id: userId },
        include: { faculty: true }
      });
    } else {
      user = await prisma.user.findUnique({
        where: { id: userId }
      });
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: { user }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile',
      error: error.message
    });
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const userId = req.user.id;
    const { firstName, lastName, phone, email } = req.body;

    await prisma.user.update({
      where: { id: userId },
      data: {
        first_name: firstName,
        last_name: lastName,
        phone,
        email
      }
    });

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
};

// Change password
const changePassword = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    // Get current password hash
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const saltRounds = 12;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: {
        password_hash: newPasswordHash
      }
    });

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password',
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword
};