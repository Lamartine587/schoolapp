const Assignment = require('../models/Assignment');
const User = require('../models/User');
const Notification = require('../models/Notification');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get assignments for student
// @route   GET /api/v1/assignments
// @access  Private (Student)
exports.getAssignments = async (req, res, next) => {
  try {
    const { status, subject, page = 1, limit = 10 } = req.query;
    const studentId = req.user.id;

    let query = {
      formLevel: req.user.profile.grade,
      isPublished: true
    };

    if (subject) {
      query.subject = subject;
    }

    const assignments = await Assignment.find(query)
      .populate('subject', 'name')
      .populate('teacher', 'name profile.avatar')
      .select('-submissions')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Add submission status for each assignment
    const assignmentsWithStatus = await Promise.all(
      assignments.map(async (assignment) => {
        const submission = await Assignment.findOne({
          _id: assignment._id,
          'submissions.student': studentId
        }, { 'submissions.$': 1 });

        return {
          ...assignment.toObject(),
          studentSubmission: submission ? submission.submissions[0] : null,
          status: getAssignmentStatus(assignment, studentId)
        };
      })
    );

    const total = await Assignment.countDocuments(query);

    res.status(200).json({
      success: true,
      count: assignmentsWithStatus.length,
      total,
      data: assignmentsWithStatus
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit assignment
// @route   POST /api/v1/assignments/:id/submit
// @access  Private (Student)
exports.submitAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return next(new ErrorResponse('Assignment not found', 404));
    }

    if (assignment.dueDate < new Date()) {
      return next(new ErrorResponse('Assignment due date has passed', 400));
    }

    const existingSubmission = assignment.submissions.find(
      sub => sub.student.toString() === req.user.id
    );

    if (existingSubmission) {
      return next(new ErrorResponse('Assignment already submitted', 400));
    }

    const submission = {
      student: req.user.id,
      submittedAt: new Date(),
      status: new Date() > assignment.dueDate ? 'late' : 'submitted'
    };

    if (req.file) {
      submission.fileUrl = `/uploads/${req.file.filename}`;
      submission.fileName = req.file.originalname;
      submission.fileSize = req.file.size;
    }

    if (req.body.textSubmission) {
      submission.textSubmission = req.body.textSubmission;
    }

    assignment.submissions.push(submission);
    await assignment.save();

    // Notify teacher
    await Notification.create({
      user: assignment.teacher,
      title: 'New Assignment Submission',
      message: `${req.user.name} has submitted assignment: ${assignment.title}`,
      type: 'assignment',
      relatedEntity: {
        entityType: 'assignment',
        entityId: assignment._id
      }
    });

    res.status(200).json({
      success: true,
      data: {
        message: 'Assignment submitted successfully',
        submissionId: submission._id
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get teacher's assignments
// @route   GET /api/v1/assignments?teacher=true
// @access  Private (Teacher)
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

// @desc    Get assignment details
// @route   GET /api/v1/assignments/:id
// @access  Private
exports.getAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('subject', 'name')
      .populate('teacher', 'name profile.avatar')
      .populate('submissions.student', 'name profile.avatar');

    if (!assignment) {
      return next(new ErrorResponse('Assignment not found', 404));
    }

    // If student, only show their submission
    if (req.user.role === 'student') {
      assignment.submissions = assignment.submissions.filter(
        sub => sub.student._id.toString() === req.user.id
      );
    }

    res.status(200).json({
      success: true,
      data: assignment
    });
  } catch (error) {
    next(error);
  }
};

// Helper function
const getAssignmentStatus = (assignment, studentId) => {
  const submission = assignment.submissions.find(
    sub => sub.student.toString() === studentId
  );

  if (submission) {
    return submission.status;
  }

  if (new Date() > assignment.dueDate) {
    return 'overdue';
  }

  return 'pending';
};