const Progress = require('../models/Progress');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get user progress
// @route   GET /api/v1/progress
// @access  Private
exports.getProgress = async (req, res, next) => {
  try {
    const progress = await Progress.find({ student: req.user.id })
      .populate('subject', 'name formLevel')
      .populate('quizResults.quiz', 'title topic')
      .populate('assignmentResults.assignment', 'title maxPoints')
      .sort('-updatedAt');

    res.status(200).json({
      success: true,
      count: progress.length,
      data: progress
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create progress record
// @route   POST /api/v1/progress
// @access  Private
exports.createProgress = async (req, res, next) => {
  try {
    req.body.student = req.user.id;

    const progress = await Progress.create(req.body);

    const populatedProgress = await Progress.findById(progress._id)
      .populate('subject', 'name formLevel');

    res.status(201).json({
      success: true,
      data: populatedProgress
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update progress
// @route   PUT /api/v1/progress/:id
// @access  Private
exports.updateProgress = async (req, res, next) => {
  try {
    let progress = await Progress.findById(req.params.id);

    if (!progress) {
      return next(new ErrorResponse('Progress record not found', 404));
    }

    if (progress.student.toString() !== req.user.id) {
      return next(new ErrorResponse('Not authorized to update this progress record', 403));
    }

    progress = await Progress.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('subject', 'name formLevel');

    res.status(200).json({
      success: true,
      data: progress
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student progress (for teachers/parents)
// @route   GET /api/v1/progress/student/:studentId
// @access  Private
exports.getStudentProgress = async (req, res, next) => {
  try {
    // Check authorization based on role
    if (req.user.role === 'teacher') {
      // Teachers can view their students' progress
      const student = await User.findById(req.params.studentId);
      if (!student || student.profile.school !== req.user.profile.school) {
        return next(new ErrorResponse('Not authorized to view this student\'s progress', 403));
      }
    } else if (req.user.role === 'parent') {
      // Parents can only view their children's progress
      const ParentStudent = require('../models/ParentStudent');
      const relationship = await ParentStudent.findOne({
        parent: req.user.id,
        student: req.params.studentId,
        verificationStatus: 'verified'
      });
      if (!relationship) {
        return next(new ErrorResponse('Not authorized to view this student\'s progress', 403));
      }
    } else if (req.user.role === 'student' && req.user.id !== req.params.studentId) {
      return next(new ErrorResponse('Not authorized to view this progress', 403));
    }

    const progress = await Progress.find({ student: req.params.studentId })
      .populate('subject', 'name formLevel')
      .populate('quizResults.quiz', 'title topic')
      .populate('assignmentResults.assignment', 'title maxPoints dueDate')
      .sort('-updatedAt');

    res.status(200).json({
      success: true,
      count: progress.length,
      data: progress
    });
  } catch (error) {
    next(error);
  }
};