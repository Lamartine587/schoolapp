const User = require('../models/User');
const Assignment = require('../models/Assignment');
const StudyMaterial = require('../models/StudyMaterial');
const Quiz = require('../models/Quiz');
const Progress = require('../models/Progress');
const Notification = require('../models/Notification');
const ParentStudent = require('../models/ParentStudent');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get teacher dashboard
// @route   GET /api/v1/teacher/dashboard
// @access  Private (Teacher)
exports.getTeacherDashboard = async (req, res, next) => {
  try {
    const teacherId = req.user.id;

    // Get counts for dashboard
    const [
      totalStudents,
      totalAssignments,
      pendingSubmissions,
      recentProgress
    ] = await Promise.all([
      User.countDocuments({ role: 'student', 'profile.school': req.user.profile.school }),
      Assignment.countDocuments({ teacher: teacherId }),
      Assignment.countDocuments({ 
        teacher: teacherId,
        'submissions.status': 'submitted'
      }),
      Progress.find({})
        .populate('student', 'name profile.avatar profile.grade')
        .populate('subject', 'name')
        .sort('-createdAt')
        .limit(10)
    ]);

    // Get recent assignments
    const recentAssignments = await Assignment.find({ teacher: teacherId })
      .populate('subject', 'name')
      .sort('-createdAt')
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalStudents,
          totalAssignments,
          pendingSubmissions,
          averageClassScore: 75 // This would be calculated from actual data
        },
        recentProgress,
        recentAssignments
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get teacher's students
// @route   GET /api/v1/teacher/students
// @access  Private (Teacher)
exports.getTeacherStudents = async (req, res, next) => {
  try {
    const { grade, subject, page = 1, limit = 20 } = req.query;

    let query = { 
      role: 'student',
      'profile.school': req.user.profile.school
    };

    if (grade) {
      query['profile.grade'] = grade;
    }

    const students = await User.find(query)
      .select('name email profile.avatar profile.grade profile.admissionNumber progress ranking')
      .sort('name')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      count: students.length,
      total,
      data: students
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student progress details
// @route   GET /api/v1/teacher/students/:studentId/progress
// @access  Private (Teacher)
exports.getStudentProgressDetails = async (req, res, next) => {
  try {
    const student = await User.findById(req.params.studentId)
      .select('name profile progress ranking subjects');

    if (!student) {
      return next(new ErrorResponse('Student not found', 404));
    }

    const progress = await Progress.find({ student: req.params.studentId })
      .populate('subject', 'name')
      .sort('-createdAt');

    const assignments = await Assignment.find({
      'submissions.student': req.params.studentId
    })
      .populate('subject', 'name')
      .select('title dueDate submissions');

    const quizzes = await Quiz.find({
      'attempts.student': req.params.studentId
    })
      .select('title topic attempts');

    res.status(200).json({
      success: true,
      data: {
        student,
        progress,
        assignments: assignments.map(assignment => ({
          _id: assignment._id,
          title: assignment.title,
          dueDate: assignment.dueDate,
          submission: assignment.submissions.find(sub => 
            sub.student.toString() === req.params.studentId
          ),
          subject: assignment.subject
        })),
        quizzes
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create assignment
// @route   POST /api/v1/teacher/assignments
// @access  Private (Teacher)
exports.createAssignment = async (req, res, next) => {
  try {
    const assignmentData = {
      ...req.body,
      teacher: req.user.id
    };

    const assignment = await Assignment.create(assignmentData);

    // Create notifications for students
    await createAssignmentNotifications(assignment);

    res.status(201).json({
      success: true,
      data: assignment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Grade assignment submission
// @route   PUT /api/v1/teacher/assignments/:assignmentId/submissions/:submissionId/grade
// @access  Private (Teacher)
exports.gradeAssignment = async (req, res, next) => {
  try {
    const { assignmentId, submissionId } = req.params;
    const { grade, feedback } = req.body;

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return next(new ErrorResponse('Assignment not found', 404));
    }

    if (assignment.teacher.toString() !== req.user.id) {
      return next(new ErrorResponse('Not authorized to grade this assignment', 403));
    }

    const submission = assignment.submissions.id(submissionId);
    if (!submission) {
      return next(new ErrorResponse('Submission not found', 404));
    }

    submission.grade = grade;
    submission.feedback = feedback;
    submission.gradedBy = req.user.id;
    submission.gradedAt = new Date();
    submission.status = 'graded';

    await assignment.save();

    // Create notification for student
    await Notification.create({
      user: submission.student,
      title: 'Assignment Graded',
      message: `Your assignment "${assignment.title}" has been graded. You scored ${grade}/${assignment.maxPoints}`,
      type: 'assignment',
      relatedEntity: {
        entityType: 'assignment',
        entityId: assignment._id
      },
      priority: 'medium'
    });

    res.status(200).json({
      success: true,
      data: submission
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload study material
// @route   POST /api/v1/teacher/study-materials
// @access  Private (Teacher)
exports.uploadStudyMaterial = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new ErrorResponse('Please upload a file', 400));
    }

    const studyMaterialData = {
      ...req.body,
      teacher: req.user.id,
      fileUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype
    };

    const studyMaterial = await StudyMaterial.create(studyMaterialData);

    res.status(201).json({
      success: true,
      data: studyMaterial
    });
  } catch (error) {
    next(error);
  }
};

// Add to teacher.js controller

// @desc    Get teacher's assignments
// @route   GET /api/v1/assignments?teacher=true
// @access  Private (Teacher)
// Add this to your assignment controller or modify existing route
exports.getTeacherAssignments = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const teacherId = req.user.id;

    let query = { teacher: teacherId };

    if (status === 'published') {
      query.isPublished = true;
    } else if (status === 'draft') {
      query.isPublished = false;
    }

    const assignments = await Assignment.find(query)
      .populate('subject', 'name')
      .populate('submissions.student', 'name profile.avatar')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Calculate submission stats
    const assignmentsWithStats = assignments.map(assignment => {
      const totalSubmissions = assignment.submissions.length;
      const pendingGrading = assignment.submissions.filter(
        sub => sub.status === 'submitted'
      ).length;
      const graded = assignment.submissions.filter(
        sub => sub.status === 'graded'
      ).length;

      return {
        ...assignment.toObject(),
        stats: {
          totalSubmissions,
          pendingGrading,
          graded
        }
      };
    });

    const total = await Assignment.countDocuments(query);

    res.status(200).json({
      success: true,
      count: assignmentsWithStats.length,
      total,
      data: assignmentsWithStats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get class performance analytics
// @route   GET /api/v1/teacher/analytics/class
// @access  Private (Teacher)
exports.getClassAnalytics = async (req, res, next) => {
  try {
    const { grade, subject } = req.query;

    const students = await User.find({
      role: 'student',
      'profile.grade': grade,
      'profile.school': req.user.profile.school
    }).select('name progress ranking profile.avatar');

    const assignments = await Assignment.find({
      teacher: req.user.id,
      formLevel: grade
    }).populate('submissions.student', 'name');

    const analytics = {
      classAverage: calculateClassAverage(students),
      topPerformers: students.sort((a, b) => b.progress.averageScore - a.progress.averageScore).slice(0, 5),
      strugglingStudents: students.filter(s => s.progress.averageScore < 50).slice(0, 5),
      assignmentCompletion: calculateAssignmentCompletion(assignments),
      subjectPerformance: calculateSubjectPerformance(students, subject)
    };

    res.status(200).json({
      success: true,
      data: analytics
    });
  } catch (error) {
    next(error);
  }
};

// Helper functions
const createAssignmentNotifications = async (assignment) => {
  // This would create notifications for all students in the class
  // Implementation depends on your student-class structure
};

const calculateClassAverage = (students) => {
  if (students.length === 0) return 0;
  const total = students.reduce((sum, student) => sum + student.progress.averageScore, 0);
  return total / students.length;
};

const calculateAssignmentCompletion = (assignments) => {
  // Implementation for assignment completion rates
  return {
    completed: 75,
    pending: 15,
    missing: 10
  };
};

const calculateSubjectPerformance = (students, subject) => {
  // Implementation for subject-specific performance
  return students.map(student => ({
    student: student.name,
    score: student.progress.averageScore,
    improvement: 5 // This would be calculated from historical data
  }));
};