const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const cloudinary = require('../utils/cloudinary');
const fs = require('fs');

// @desc    Get user profile
// @route   GET /api/v1/profile/me
// @access  Private
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/v1/profile/update
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const updateFields = {
      name: req.body.name,
      'profile.dateOfBirth': req.body.dateOfBirth,
      'profile.gender': req.body.gender,
      'profile.phone': req.body.phone,
      'profile.address': req.body.address,
      'profile.school': req.body.school,
      'profile.schoolCode': req.body.schoolCode,
      'profile.admissionNumber': req.body.admissionNumber,
      'profile.grade': req.body.grade,
      'profile.bio': req.body.bio,
      'profile.academicInterests': req.body.academicInterests,
      'profile.careerAspirations': req.body.careerAspirations,
      'aiPreferences.learningStyle': req.body.learningStyle,
      'aiPreferences.difficultyLevel': req.body.difficultyLevel,
      'aiPreferences.aiTutorEnabled': req.body.aiTutorEnabled
    };

    // Remove undefined fields
    Object.keys(updateFields).forEach(key => {
      if (updateFields[key] === undefined) {
        delete updateFields[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload profile picture
// @route   PUT /api/v1/profile/avatar
// @access  Private
exports.uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new ErrorResponse('Please upload an image file', 400));
    }

    // For now, we'll just update the user with file path
    // In production, you'd upload to Cloudinary
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { 
        'profile.avatar': `/uploads/${req.file.filename}`
      },
      { new: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete profile picture
// @route   DELETE /api/v1/profile/avatar
// @access  Private
exports.deleteAvatar = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { 
        'profile.avatar': 'default_avatar.png'
      },
      { new: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload document
// @route   POST /api/v1/profile/upload-document
// @access  Private
exports.uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new ErrorResponse('Please upload a file', 400));
    }

    res.status(200).json({
      success: true,
      data: {
        filename: req.file.filename,
        path: `/uploads/${req.file.filename}`,
        size: req.file.size,
        mimetype: req.file.mimetype
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get leaderboard
// @route   GET /api/v1/profile/leaderboard
// @access  Private
exports.getLeaderboard = async (req, res, next) => {
  try {
    const { grade, timeFrame = 'all-time' } = req.query;
    
    let query = { role: 'student' };
    
    if (grade) {
      query['profile.grade'] = grade;
    }

    const leaderboard = await User.find(query)
      .select('name profile.avatar profile.grade profile.school ranking progress')
      .sort({ 'ranking.overallScore': -1, 'ranking.streak.current': -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: leaderboard.length,
      data: leaderboard
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user stats
// @route   GET /api/v1/profile/stats
// @access  Private
exports.getUserStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .select('ranking progress subjects profile.grade');
    
    const stats = {
      overallRank: user.ranking.rank,
      streak: user.ranking.streak.current,
      totalStudyTime: user.progress.totalStudyTime,
      lessonsCompleted: user.progress.totalLessonsCompleted,
      quizzesTaken: user.progress.quizzesTaken,
      averageScore: user.progress.averageScore,
      badges: user.ranking.badges.length
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};