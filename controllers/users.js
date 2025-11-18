const User = require('../models/User');
const Progress = require('../models/Progress');
const ParentStudent = require('../models/ParentStudent');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all users
// @route   GET /api/v1/users
// @access  Private (Admin/Teacher)
exports.getUsers = async (req, res, next) => {
  try {
    const { role, grade, school, page = 1, limit = 20 } = req.query;

    // Build query
    let query = {};

    // Filter by role
    if (role) {
      query.role = role;
    }

    // Filter by grade (for students)
    if (grade) {
      query['profile.grade'] = grade;
    }

    // Filter by school
    if (school) {
      query['profile.school'] = school;
    }

    // Teachers can only see users from their school
    if (req.user.role === 'teacher') {
      query['profile.school'] = req.user.profile.school;
    }

    const users = await User.find(query)
      .select('-password')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      count: users.length,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      },
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user
// @route   GET /api/v1/users/:id
// @access  Private
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('teachingSubjects.subject', 'name formLevel')
      .populate('children.student', 'name profile.avatar profile.grade');

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    // Authorization check
    if (req.user.role !== 'admin' && req.user.role !== 'teacher' && req.user.id !== req.params.id) {
      return next(new ErrorResponse('Not authorized to access this user', 403));
    }

    // Teachers can only access users from their school
    if (req.user.role === 'teacher' && user.profile.school !== req.user.profile.school) {
      return next(new ErrorResponse('Not authorized to access this user', 403));
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create user
// @route   POST /api/v1/users
// @access  Private (Admin)
exports.createUser = async (req, res, next) => {
  try {
    const { 
      name, 
      email, 
      password, 
      role, 
      school, 
      grade, 
      subjects,
      phone,
      admissionNumber,
      teacherId,
      parentId,
      department,
      qualifications
    } = req.body;

    // Validate required fields based on role
    if (role === 'student' && !grade) {
      return next(new ErrorResponse('Grade is required for students', 400));
    }

    if ((role === 'teacher' || role === 'admin') && !school) {
      return next(new ErrorResponse('School is required for staff', 400));
    }

    if (role === 'parent' && !phone) {
      return next(new ErrorResponse('Phone number is required for parents', 400));
    }

    const userData = {
      name,
      email,
      password,
      role,
      'profile.school': school,
      'profile.phone': phone,
      'profile.admissionNumber': admissionNumber,
      subjects
    };

    // Add role-specific fields
    if (role === 'student') {
      userData['profile.grade'] = grade;
    }

    if (role === 'teacher') {
      userData['profile.teacherId'] = teacherId;
      userData['profile.department'] = department;
      userData['profile.qualifications'] = qualifications;
    }

    if (role === 'parent') {
      userData['profile.parentId'] = parentId;
    }

    const user = await User.create(userData);

    res.status(201).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user
// @route   PUT /api/v1/users/:id
// @access  Private (Admin)
exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    // Only admin can update any user, teachers can only update their students
    if (req.user.role === 'teacher') {
      if (user.profile.school !== req.user.profile.school) {
        return next(new ErrorResponse('Not authorized to update this user', 403));
      }
      if (user.role !== 'student') {
        return next(new ErrorResponse('Teachers can only update student profiles', 403));
      }
    } else if (req.user.role !== 'admin') {
      return next(new ErrorResponse('Not authorized to update this user', 403));
    }

    const updateFields = {
      name: req.body.name,
      email: req.body.email,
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
      'profile.teacherId': req.body.teacherId,
      'profile.department': req.body.department,
      'profile.qualifications': req.body.qualifications,
      'profile.parentId': req.body.parentId,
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

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      updateFields,
      {
        new: true,
        runValidators: true
      }
    ).select('-password');

    res.status(200).json({
      success: true,
      data: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/v1/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    // Only admin can delete users
    if (req.user.role !== 'admin') {
      return next(new ErrorResponse('Not authorized to delete users', 403));
    }

    // Prevent self-deletion
    if (req.user.id === req.params.id) {
      return next(new ErrorResponse('You cannot delete your own account', 400));
    }

    await User.findByIdAndDelete(req.params.id);

    // Clean up related data
    await Progress.deleteMany({ student: req.params.id });
    await ParentStudent.deleteMany({ 
      $or: [
        { parent: req.params.id },
        { student: req.params.id }
      ]
    });

    res.status(200).json({
      success: true,
      data: {},
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user progress
// @route   GET /api/v1/users/:id/progress
// @access  Private
exports.getUserProgress = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    // Authorization check
    if (req.user.role === 'teacher') {
      if (user.profile.school !== req.user.profile.school) {
        return next(new ErrorResponse('Not authorized to view this user\'s progress', 403));
      }
    } else if (req.user.role === 'parent') {
      const parentStudent = await ParentStudent.findOne({
        parent: req.user.id,
        student: req.params.id,
        verificationStatus: 'verified'
      });
      if (!parentStudent) {
        return next(new ErrorResponse('Not authorized to view this user\'s progress', 403));
      }
    } else if (req.user.role === 'student' && req.user.id !== req.params.id) {
      return next(new ErrorResponse('Not authorized to view this progress', 403));
    }

    const progress = await Progress.find({ student: req.params.id })
      .populate('subject', 'name formLevel')
      .populate('quizResults.quiz', 'title topic')
      .populate('assignmentResults.assignment', 'title maxPoints dueDate')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      data: {
        user: {
          name: user.name,
          grade: user.profile.grade,
          school: user.profile.school,
          avatar: user.profile.avatar
        },
        progress,
        summary: {
          averageScore: user.progress.averageScore,
          totalStudyTime: user.progress.totalStudyTime,
          quizzesTaken: user.progress.quizzesTaken,
          assignmentsCompleted: user.progress.assignmentsCompleted,
          performanceLevel: user.performance?.level || 'average'
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user statistics
// @route   GET /api/v1/users/:id/stats
// @access  Private
exports.getUserStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('name profile progress ranking subjects');

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    // Authorization check (same as get user progress)
    if (req.user.role === 'teacher') {
      if (user.profile.school !== req.user.profile.school) {
        return next(new ErrorResponse('Not authorized to view this user\'s stats', 403));
      }
    } else if (req.user.role === 'parent') {
      const parentStudent = await ParentStudent.findOne({
        parent: req.user.id,
        student: req.params.id,
        verificationStatus: 'verified'
      });
      if (!parentStudent) {
        return next(new ErrorResponse('Not authorized to view this user\'s stats', 403));
      }
    } else if (req.user.role === 'student' && req.user.id !== req.params.id) {
      return next(new ErrorResponse('Not authorized to view this stats', 403));
    }

    const stats = {
      overallRank: user.ranking.rank,
      streak: user.ranking.streak.current,
      totalStudyTime: user.progress.totalStudyTime,
      lessonsCompleted: user.progress.totalLessonsCompleted,
      quizzesTaken: user.progress.quizzesTaken,
      averageScore: user.progress.averageScore,
      badges: user.ranking.badges.length,
      performanceLevel: user.performance?.level || 'average',
      subjectPerformance: await getSubjectPerformance(req.params.id)
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user status (activate/deactivate)
// @route   PUT /api/v1/users/:id/status
// @access  Private (Admin)
exports.updateUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    if (req.user.role !== 'admin') {
      return next(new ErrorResponse('Not authorized to update user status', 403));
    }

    // Prevent self-deactivation
    if (req.user.id === req.params.id && !isActive) {
      return next(new ErrorResponse('You cannot deactivate your own account', 400));
    }

    user.isActive = isActive;
    await user.save();

    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        isActive: user.isActive
      },
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's children (for parents)
// @route   GET /api/v1/users/:id/children
// @access  Private (Parent/Admin)
exports.getUserChildren = async (req, res, next) => {
  try {
    // Only parents can view their own children, admins can view any
    if (req.user.role === 'parent' && req.user.id !== req.params.id) {
      return next(new ErrorResponse('Not authorized to view these children', 403));
    }

    const childrenRelations = await ParentStudent.find({ 
      parent: req.params.id,
      verificationStatus: 'verified'
    })
      .populate('student', 'name profile.avatar profile.grade profile.school progress ranking')
      .select('-verificationCode');

    const children = childrenRelations.map(relation => ({
      ...relation.student.toObject(),
      relationship: relation.relationship,
      canViewProgress: relation.canViewProgress,
      canReceiveNotifications: relation.canReceiveNotifications
    }));

    res.status(200).json({
      success: true,
      count: children.length,
      data: children
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get teacher's students
// @route   GET /api/v1/users/:id/students
// @access  Private (Teacher/Admin)
exports.getTeacherStudents = async (req, res, next) => {
  try {
    const teacher = await User.findById(req.params.id);

    if (!teacher) {
      return next(new ErrorResponse('Teacher not found', 404));
    }

    // Authorization check
    if (req.user.role === 'teacher' && req.user.id !== req.params.id) {
      return next(new ErrorResponse('Not authorized to view these students', 403));
    }

    const students = await User.find({
      role: 'student',
      'profile.school': teacher.profile.school
    })
      .select('name profile.avatar profile.grade profile.admissionNumber progress ranking')
      .sort('profile.grade name');

    res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search users
// @route   GET /api/v1/users/search
// @access  Private (Admin/Teacher)
exports.searchUsers = async (req, res, next) => {
  try {
    const { q, role, grade, school } = req.query;

    if (!q || q.length < 2) {
      return next(new ErrorResponse('Search query must be at least 2 characters long', 400));
    }

    let query = {
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { 'profile.admissionNumber': { $regex: q, $options: 'i' } },
        { 'profile.teacherId': { $regex: q, $options: 'i' } },
        { 'profile.parentId': { $regex: q, $options: 'i' } }
      ]
    };

    // Add filters
    if (role) query.role = role;
    if (grade) query['profile.grade'] = grade;
    if (school) query['profile.school'] = school;

    // Teachers can only search within their school
    if (req.user.role === 'teacher') {
      query['profile.school'] = req.user.profile.school;
    }

    const users = await User.find(query)
      .select('name email role profile.avatar profile.grade profile.school profile.admissionNumber')
      .limit(20)
      .sort('name');

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk create users (for admin)
// @route   POST /api/v1/users/bulk
// @access  Private (Admin)
exports.bulkCreateUsers = async (req, res, next) => {
  try {
    const { users } = req.body;

    if (!users || !Array.isArray(users) || users.length === 0) {
      return next(new ErrorResponse('Please provide an array of users', 400));
    }

    if (users.length > 100) {
      return next(new ErrorResponse('Cannot create more than 100 users at once', 400));
    }

    // Validate each user
    const validatedUsers = users.map((user, index) => {
      if (!user.name || !user.email || !user.role) {
        throw new Error(`User ${index + 1}: name, email, and role are required`);
      }

      if (user.role === 'student' && !user.grade) {
        throw new Error(`User ${index + 1}: grade is required for students`);
      }

      // Generate random password if not provided
      const password = user.password || generateRandomPassword();

      return {
        name: user.name,
        email: user.email,
        password: password,
        role: user.role,
        'profile.school': user.school,
        'profile.grade': user.grade,
        'profile.phone': user.phone,
        'profile.admissionNumber': user.admissionNumber,
        'profile.teacherId': user.teacherId,
        'profile.parentId': user.parentId,
        subjects: user.subjects || []
      };
    });

    const createdUsers = await User.insertMany(validatedUsers);

    res.status(201).json({
      success: true,
      count: createdUsers.length,
      data: createdUsers,
      message: `${createdUsers.length} users created successfully`
    });
  } catch (error) {
    next(error);
  }
};

// Helper functions
const getSubjectPerformance = async (studentId) => {
  const progress = await Progress.find({ student: studentId })
    .populate('subject', 'name')
    .select('subject score');

  const subjectMap = {};
  
  progress.forEach(item => {
    if (item.subject && item.score) {
      const subjectName = item.subject.name;
      if (!subjectMap[subjectName]) {
        subjectMap[subjectName] = {
          totalScore: 0,
          count: 0
        };
      }
      subjectMap[subjectName].totalScore += item.score;
      subjectMap[subjectName].count += 1;
    }
  });

  return Object.keys(subjectMap).map(subject => ({
    subject,
    averageScore: Math.round(subjectMap[subject].totalScore / subjectMap[subject].count),
    attempts: subjectMap[subject].count
  }));
};

const generateRandomPassword = () => {
  const length = 8;
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  return password;
};