const { validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get all feedback questions
const getFeedbackQuestions = async (req, res) => {
  try {
    const questions = await prisma.feedbackQuestion.findMany({
      where: { is_active: true },
      orderBy: { question_order: 'asc' },
      select: {
        id: true,
        question_text: true,
        question_order: true
      }
    });

    res.json({
      success: true,
      data: { questions }
    });

  } catch (error) {
    console.error('Get feedback questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get feedback questions',
      error: error.message
    });
  }
};

// Get faculty list for feedback (for students)
const getFacultyForFeedback = async (req, res) => {
  try {
    const studentId = req.user.id;

    // Get student's department and semester
    const studentInfo = await prisma.student.findFirst({
      where: { user_id: studentId },
      select: { department: true, semester: true, id: true }
    });

    if (!studentInfo) {
      return res.status(404).json({
        success: false,
        message: 'Student information not found'
      });
    }

    const { department, semester, id: dbStudentId } = studentInfo;

    // Get faculty teaching subjects in student's department and semester
    const faculty = await prisma.$queryRaw`
      SELECT DISTINCT
        f.id as faculty_id,
        u.first_name,
        u.last_name,
        f.designation,
        s.subject_name,
        s.subject_code,
        s.id as subject_id,
        CASE
          WHEN fs.id IS NOT NULL THEN TRUE
          ELSE FALSE
        END as feedback_submitted
      FROM faculty f
      JOIN user u ON f.user_id = u.id
      JOIN faculty_subject fs_map ON f.id = fs_map.faculty_id
      JOIN subject s ON fs_map.subject_id = s.id
      LEFT JOIN feedback_submission fs ON (
        fs.student_id = ${dbStudentId} AND
        fs.faculty_id = f.id AND
        fs.subject_id = s.id AND
        fs.academic_year = '2024-25'
      )
      WHERE s.department = ${department} AND s.semester = ${semester} AND u.is_active = TRUE
      ORDER BY u.first_name, u.last_name, s.subject_name
    `;

    res.json({
      success: true,
      data: { faculty }
    });

  } catch (error) {
    console.error('Get faculty for feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get faculty list',
      error: error.message
    });
  }
};

// Submit feedback
const submitFeedback = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const studentUserId = req.user.id;
    const { facultyId, subjectId, responses, academicYear = '2024-25' } = req.body;

    // Get student ID
    const studentInfo = await prisma.student.findFirst({
      where: { user_id: studentUserId },
      select: { id: true, semester: true }
    });

    if (!studentInfo) {
      return res.status(404).json({
        success: false,
        message: 'Student information not found'
      });
    }

    const studentId = studentInfo.id;
    const semester = studentInfo.semester;

    // Check if feedback already submitted
    const existingFeedback = await prisma.feedbackSubmission.findFirst({
      where: {
        student_id: studentId,
        faculty_id: facultyId,
        subject_id: subjectId,
        academic_year: academicYear
      }
    });

    if (existingFeedback) {
      return res.status(400).json({
        success: false,
        message: 'Feedback already submitted for this faculty and subject'
      });
    }

    // Get active feedback questions
    const activeQuestions = await prisma.feedbackQuestion.findMany({
      where: { is_active: true },
      select: { id: true }
    });

    // Validate that responses match active questions
    if (!responses || responses.length !== activeQuestions.length) {
      return res.status(400).json({
        success: false,
        message: `Expected ${activeQuestions.length} responses, but received ${responses.length}`
      });
    }

    // Validate that all response question IDs are valid
    const activeQuestionIds = activeQuestions.map(q => q.id);
    const responseQuestionIds = responses.map(r => r.questionId);

    const invalidQuestionIds = responseQuestionIds.filter(id => !activeQuestionIds.includes(id));
    if (invalidQuestionIds.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'One or more question IDs in the responses are invalid'
      });
    }

    // Transaction: Insert feedback submission and responses
    const result = await prisma.$transaction(async (tx) => {
      const submission = await tx.feedbackSubmission.create({
        data: {
          student_id: studentId,
          faculty_id: facultyId,
          subject_id: subjectId,
          user_id: studentUserId,
          academic_year: academicYear,
          semester
        }
      });

      for (const response of responses) {
        await tx.feedbackResponse.create({
          data: {
            submission_id: submission.id,
            question_id: response.questionId,
            rating: response.rating,
            comments: response.comments || null
          }
        });
      }

      return submission.id;
    });

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: { submissionId: result }
    });

  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit feedback',
      error: error.message
    });
  }
};

// Get feedback analytics for faculty
const getFacultyFeedbackAnalytics = async (req, res) => {
  try {
    const facultyUserId = req.user.id;
    const { academicYear = '2024-25', subjectId } = req.query;

    // Get faculty ID
    const facultyInfo = await prisma.faculty.findFirst({
      where: { user_id: facultyUserId },
      select: { id: true }
    });

    if (!facultyInfo) {
      return res.status(404).json({
        success: false,
        message: 'Faculty information not found'
      });
    }

    const facultyId = facultyInfo.id;

    // Build query conditions
    let whereCondition = `fs.faculty_id = ${facultyId} AND fs.academic_year = ${academicYear}`;
    if (subjectId) {
      whereCondition += ` AND fs.subject_id = ${subjectId}`;
    }

    // Get overall statistics
    const overallStats = await prisma.$queryRawUnsafe(`
      SELECT
        COUNT(DISTINCT fs.id) as total_submissions,
        COUNT(DISTINCT fs.subject_id) as subjects_count,
        AVG(fr.rating) as overall_average_rating,
        COUNT(CASE WHEN fr.rating = 5 THEN 1 END) as excellent_count,
        COUNT(CASE WHEN fr.rating = 4 THEN 1 END) as very_good_count,
        COUNT(CASE WHEN fr.rating = 3 THEN 1 END) as good_count,
        COUNT(CASE WHEN fr.rating = 2 THEN 1 END) as average_count,
        COUNT(CASE WHEN fr.rating = 1 THEN 1 END) as poor_count
      FROM feedback_submission fs
      JOIN feedback_response fr ON fs.id = fr.submission_id
      WHERE ${whereCondition}
    `);

    // Get question-wise analytics
    const questionAnalytics = await prisma.$queryRawUnsafe(`
      SELECT
        fq.id as question_id,
        fq.question_text,
        fq.question_order,
        AVG(fr.rating) as average_rating,
        COUNT(fr.id) as response_count,
        COUNT(CASE WHEN fr.rating = 5 THEN 1 END) as excellent_count,
        COUNT(CASE WHEN fr.rating = 4 THEN 1 END) as very_good_count,
        COUNT(CASE WHEN fr.rating = 3 THEN 1 END) as good_count,
        COUNT(CASE WHEN fr.rating = 2 THEN 1 END) as average_count,
        COUNT(CASE WHEN fr.rating = 1 THEN 1 END) as poor_count
      FROM feedback_question fq
      LEFT JOIN feedback_response fr ON fq.id = fr.question_id
      LEFT JOIN feedback_submission fs ON fr.submission_id = fs.id
      WHERE fq.is_active = TRUE AND (fs.id IS NULL OR (${whereCondition}))
      GROUP BY fq.id, fq.question_text, fq.question_order
      ORDER BY fq.question_order
    `);

    // Get subject-wise analytics if not filtered by subject
    let subjectAnalytics = [];
    if (!subjectId) {
      subjectAnalytics = await prisma.$queryRawUnsafe(`
        SELECT
          s.id as subject_id,
          s.subject_name,
          s.subject_code,
          COUNT(DISTINCT fs.id) as submission_count,
          AVG(fr.rating) as average_rating
        FROM subject s
        JOIN feedback_submission fs ON s.id = fs.subject_id
        JOIN feedback_response fr ON fs.id = fr.submission_id
        WHERE fs.faculty_id = ${facultyId} AND fs.academic_year = ${academicYear}
        GROUP BY s.id, s.subject_name, s.subject_code
        ORDER BY s.subject_name
      `);
    }

    res.json({
      success: true,
      data: {
        overallStats: overallStats[0],
        questionAnalytics,
        subjectAnalytics,
        filters: {
          academicYear,
          subjectId: subjectId || null
        }
      }
    });

  } catch (error) {
    console.error('Get faculty feedback analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get feedback analytics',
      error: error.message
    });
  }
};

// Get feedback reports for admin
const getAdminFeedbackReports = async (req, res) => {
  try {
    const { academicYear = '2024-25', department, facultyId, subjectId } = req.query;

    // Build query conditions
    let whereConditions = [`fs.academic_year = '${academicYear}'`];
    if (department) whereConditions.push(`f.department = '${department}'`);
    if (facultyId) whereConditions.push(`fs.faculty_id = ${facultyId}`);
    if (subjectId) whereConditions.push(`fs.subject_id = ${subjectId}`);
    const whereClause = whereConditions.join(' AND ');

    // Get comprehensive report
    const reportData = await prisma.$queryRawUnsafe(`
      SELECT
        u.first_name,
        u.last_name,
        f.faculty_id,
        f.department,
        f.designation,
        s.subject_name,
        s.subject_code,
        COUNT(DISTINCT fs.id) as total_submissions,
        AVG(fr.rating) as average_rating,
        COUNT(CASE WHEN fr.rating = 5 THEN 1 END) as excellent_count,
        COUNT(CASE WHEN fr.rating = 4 THEN 1 END) as very_good_count,
        COUNT(CASE WHEN fr.rating = 3 THEN 1 END) as good_count,
        COUNT(CASE WHEN fr.rating = 2 THEN 1 END) as average_count,
        COUNT(CASE WHEN fr.rating = 1 THEN 1 END) as poor_count
      FROM faculty f
      JOIN user u ON f.user_id = u.id
      JOIN feedback_submission fs ON f.id = fs.faculty_id
      JOIN subject s ON fs.subject_id = s.id
      JOIN feedback_response fr ON fs.id = fr.submission_id
      WHERE ${whereClause}
      GROUP BY f.id, s.id
      ORDER BY f.department, u.first_name, u.last_name, s.subject_name
    `);

    // Get department-wise summary
    const departmentSummary = await prisma.$queryRawUnsafe(`
      SELECT
        f.department,
        COUNT(DISTINCT f.id) as faculty_count,
        COUNT(DISTINCT fs.id) as total_submissions,
        AVG(fr.rating) as average_rating
      FROM faculty f
      JOIN feedback_submission fs ON f.id = fs.faculty_id
      JOIN feedback_response fr ON fs.id = fr.submission_id
      WHERE ${whereClause}
      GROUP BY f.department
      ORDER BY f.department
    `);

    res.json({
      success: true,
      data: {
        reportData,
        departmentSummary,
        filters: {
          academicYear,
          department: department || null,
          facultyId: facultyId || null,
          subjectId: subjectId || null
        }
      }
    });

  } catch (error) {
    console.error('Get admin feedback reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get feedback reports',
      error: error.message
    });
  }
};

module.exports = {
  getFeedbackQuestions,
  getFacultyForFeedback,
  submitFeedback,
  getFacultyFeedbackAnalytics,
  getAdminFeedbackReports
};