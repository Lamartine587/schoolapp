const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const cloudinary = require('../utils/cloudinary');
const fs = require('fs');
const path = require('path');

// @desc    Get user profile
// @route   GET /api/v1/profile/me
// @access  Private
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-password')
      .populate('teachingSubjects.subject', 'name formLevel')
      .populate('children.student', 'name profile.avatar profile.grade');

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
      'profile.qualifications': req.body.qualifications,
      'profile.department': req.body.department,
      'profile.occupation': req.body.occupation,
      'profile.relationship': req.body.relationship,
      'notifications.emailNotifications': req.body.emailNotifications,
      'notifications.pushNotifications': req.body.pushNotifications,
      'notifications.assignmentAlerts': req.body.assignmentAlerts,
      'notifications.quizAlerts': req.body.quizAlerts,
      'notifications.progressReports': req.body.progressReports,
      subjects: req.body.subjects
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

    // Check if file is an image
    if (!req.file.mimetype.startsWith('image')) {
      // Delete uploaded file
      fs.unlinkSync(req.file.path);
      return next(new ErrorResponse('Please upload an image file', 400));
    }

    // Check file size
    if (req.file.size > process.env.MAX_FILE_UPLOAD) {
      fs.unlinkSync(req.file.path);
      return next(new ErrorResponse(`Please upload an image less than ${process.env.MAX_FILE_UPLOAD / 1000000}MB`, 400));
    }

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
    const user = await User.findById(req.user.id);

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    // If user has a custom avatar (not default), delete the file
    if (user.profile.avatar && user.profile.avatar !== 'default_avatar.png') {
      const avatarPath = path.join(__dirname, '..', user.profile.avatar);
      
      // Check if file exists and delete it
      if (fs.existsSync(avatarPath)) {
        fs.unlinkSync(avatarPath);
      }
    }

    // Reset to default avatar
    user.profile.avatar = 'default_avatar.png';
    await user.save();

    res.status(200).json({
      success: true,
      data: user,
      message: 'Profile picture deleted successfully'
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

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/jpg',
      'image/png'
    ];

    if (!allowedTypes.includes(req.file.mimetype)) {
      fs.unlinkSync(req.file.path);
      return next(new ErrorResponse('Please upload a valid document or image file', 400));
    }

    res.status(200).json({
      success: true,
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: `/uploads/${req.file.filename}`,
        size: req.file.size,
        mimetype: req.file.mimetype,
        uploadedAt: new Date()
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
    const { grade, timeFrame = 'all-time', limit = 50 } = req.query;
    
    let query = { role: 'student', isActive: true };
    
    if (grade) {
      query['profile.grade'] = grade;
    }

    // Time frame filtering would be implemented based on your needs
    let sortCriteria = { 'ranking.overallScore': -1, 'ranking.streak.current': -1 };

    const leaderboard = await User.find(query)
      .select('name profile.avatar profile.grade profile.school ranking progress')
      .sort(sortCriteria)
      .limit(parseInt(limit));

    // Add rank position
    const leaderboardWithRank = leaderboard.map((user, index) => ({
      ...user.toObject(),
      rank: index + 1
    }));

    res.status(200).json({
      success: true,
      count: leaderboardWithRank.length,
      data: leaderboardWithRank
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
      .select('ranking progress subjects profile.grade profile.school');

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    const stats = {
      overallRank: user.ranking.rank,
      streak: user.ranking.streak.current,
      longestStreak: user.ranking.streak.longest,
      totalStudyTime: user.progress.totalStudyTime,
      lessonsCompleted: user.progress.totalLessonsCompleted,
      quizzesTaken: user.progress.quizzesTaken,
      assignmentsCompleted: user.progress.assignmentsCompleted,
      averageScore: user.progress.averageScore,
      badges: user.ranking.badges.length,
      performanceLevel: user.performance?.level || 'average',
      weeklyGoalProgress: Math.min(100, Math.round((user.progress.totalStudyTime / user.progress.weeklyGoal) * 100))
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update study preferences
// @route   PUT /api/v1/profile/study-preferences
// @access  Private
exports.updateStudyPreferences = async (req, res, next) => {
  try {
    const {
      preferredStudyTime,
      studySessionLength,
      breakLength,
      weeklyTarget,
      notificationsEnabled
    } = req.body;

    const updateFields = {
      'studyPreferences.preferredStudyTime': preferredStudyTime,
      'studyPreferences.studySessionLength': studySessionLength,
      'studyPreferences.breakLength': breakLength,
      'studyPreferences.weeklyTarget': weeklyTarget,
      'studyPreferences.notificationsEnabled': notificationsEnabled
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
      data: user.studyPreferences,
      message: 'Study preferences updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user badges
// @route   GET /api/v1/profile/badges
// @access  Private
exports.getUserBadges = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .select('ranking.badges name profile.avatar');

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    // Categorize badges
    const categorizedBadges = {
      academic: user.ranking.badges.filter(badge => 
        ['quiz', 'assignment', 'performance'].includes(badge.category)
      ),
      streak: user.ranking.badges.filter(badge => badge.category === 'streak'),
      participation: user.ranking.badges.filter(badge => badge.category === 'participation'),
      achievement: user.ranking.badges.filter(badge => badge.category === 'achievement')
    };

    res.status(200).json({
      success: true,
      data: {
        totalBadges: user.ranking.badges.length,
        badges: user.ranking.badges,
        categorizedBadges
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update privacy settings
// @route   PUT /api/v1/profile/privacy
// @access  Private
exports.updatePrivacySettings = async (req, res, next) => {
  try {
    const {
      privacyLevel,
      showProgress,
      showRanking,
      showProfile
    } = req.body;

    const updateFields = {
      'accountSettings.privacyLevel': privacyLevel,
      'accountSettings.showProgress': showProgress,
      'accountSettings.showRanking': showRanking,
      'accountSettings.showProfile': showProfile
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
      data: user.accountSettings,
      message: 'Privacy settings updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user activity log
// @route   GET /api/v1/profile/activity
// @access  Private
exports.getUserActivity = async (req, res, next) => {
  try {
    const { limit = 20, page = 1 } = req.query;

    // This would typically come from a separate Activity model
    // For now, we'll simulate activity data
    const Progress = require('../models/Progress');
    
    const activities = await Progress.find({ student: req.user.id })
      .populate('subject', 'name')
      .populate('quizResults.quiz', 'title')
      .populate('assignmentResults.assignment', 'title')
      .select('createdAt score timeSpent quizResults assignmentResults subject')
      .sort('-createdAt')
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const formattedActivities = activities.flatMap(progress => {
      const activities = [];

      // Quiz activities
      if (progress.quizResults && progress.quizResults.length > 0) {
        progress.quizResults.forEach(quizResult => {
          activities.push({
            type: 'quiz',
            title: `Completed quiz: ${quizResult.quiz?.title || 'Unknown Quiz'}`,
            description: `Scored ${quizResult.score}%`,
            score: quizResult.score,
            subject: progress.subject?.name,
            date: quizResult.completedAt || progress.createdAt,
            metadata: {
              totalQuestions: quizResult.totalQuestions,
              correctAnswers: quizResult.correctAnswers
            }
          });
        });
      }

      // Assignment activities
      if (progress.assignmentResults && progress.assignmentResults.length > 0) {
        progress.assignmentResults.forEach(assignmentResult => {
          activities.push({
            type: 'assignment',
            title: `Submitted assignment: ${assignmentResult.assignment?.title || 'Unknown Assignment'}`,
            description: assignmentResult.grade ? `Graded: ${assignmentResult.score}/${assignmentResult.maxPoints}` : 'Submitted for grading',
            score: assignmentResult.score,
            subject: progress.subject?.name,
            date: assignmentResult.submittedAt || progress.createdAt,
            metadata: {
              maxPoints: assignmentResult.maxPoints,
              status: assignmentResult.status
            }
          });
        });
      }

      // Study session activities
      if (progress.timeSpent && progress.timeSpent > 0) {
        activities.push({
          type: 'study',
          title: 'Study session completed',
          description: `Studied ${progress.timeSpent} minutes on ${progress.subject?.name || 'General'}`,
          subject: progress.subject?.name,
          date: progress.createdAt,
          metadata: {
            duration: progress.timeSpent,
            topic: progress.topic
          }
        });
      }

      return activities;
    });

    // Sort by date and limit
    const sortedActivities = formattedActivities
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, parseInt(limit));

    res.status(200).json({
      success: true,
      count: sortedActivities.length,
      data: sortedActivities
    });
  } catch (error) {
    next(error);
  }
};