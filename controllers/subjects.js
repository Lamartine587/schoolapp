const Subject = require('../models/Subject');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all subjects
// @route   GET /api/v1/subjects
// @access  Public
exports.getSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find({ isActive: true })
      .populate('teacher', 'name profile.avatar')
      .sort('name');

    res.status(200).json({
      success: true,
      count: subjects.length,
      data: subjects
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single subject
// @route   GET /api/v1/subjects/:id
// @access  Public
exports.getSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id)
      .populate('teacher', 'name profile.avatar profile.school');

    if (!subject) {
      return next(new ErrorResponse('Subject not found', 404));
    }

    res.status(200).json({
      success: true,
      data: subject
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create subject
// @route   POST /api/v1/subjects
// @access  Private (Teacher/Admin)
exports.createSubject = async (req, res, next) => {
  try {
    // Add user to req.body
    req.body.teacher = req.user.id;

    const subject = await Subject.create(req.body);

    const populatedSubject = await Subject.findById(subject._id)
      .populate('teacher', 'name profile.avatar');

    res.status(201).json({
      success: true,
      data: populatedSubject
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update subject
// @route   PUT /api/v1/subjects/:id
// @access  Private (Teacher/Admin)
exports.updateSubject = async (req, res, next) => {
  try {
    let subject = await Subject.findById(req.params.id);

    if (!subject) {
      return next(new ErrorResponse('Subject not found', 404));
    }

    // Make sure user is subject owner or admin
    if (subject.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse('Not authorized to update this subject', 403));
    }

    subject = await Subject.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('teacher', 'name profile.avatar');

    res.status(200).json({
      success: true,
      data: subject
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete subject
// @route   DELETE /api/v1/subjects/:id
// @access  Private (Teacher/Admin)
exports.deleteSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return next(new ErrorResponse('Subject not found', 404));
    }

    // Make sure user is subject owner or admin
    if (subject.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse('Not authorized to delete this subject', 403));
    }

    await Subject.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get subjects by grade level
// @route   GET /api/v1/subjects/grade/:grade
// @access  Public
exports.getSubjectsByGrade = async (req, res, next) => {
  try {
    const { grade } = req.params;
    const validGrades = ['Form 1', 'Form 2', 'Form 3', 'Form 4'];
    
    if (!validGrades.includes(grade)) {
      return next(new ErrorResponse('Invalid grade level', 400));
    }

    const subjects = await Subject.find({ 
      formLevel: grade,
      isActive: true 
    })
      .populate('teacher', 'name profile.avatar')
      .sort('name');

    res.status(200).json({
      success: true,
      count: subjects.length,
      data: subjects
    });
  } catch (error) {
    next(error);
  }
};