const User = require('../models/User');
const ParentStudent = require('../models/ParentStudent');
const Progress = require('../models/Progress');
const Assignment = require('../models/Assignment');
const Quiz = require('../models/Quiz');
const Notification = require('../models/Notification');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get parent dashboard
// @route   GET /api/v1/parent/dashboard
// @access  Private (Parent)
exports.getParentDashboard = async (req, res, next) => {
  try {
    const parentId = req.user.id;

    // Get linked children
    const childrenRelations = await ParentStudent.find({ parent: parentId })
      .populate('student', 'name profile.avatar profile.grade profile.school progress ranking');

    const children = childrenRelations.map(rel => ({
      ...rel.student.toObject(),
      relationship: rel.relationship
    }));

    // Get recent activities for all children
    const childrenIds = children.map(child => child._id);
    
    const recentProgress = await Progress.find({ student: { $in: childrenIds } })
      .populate('student', 'name profile.avatar')
      .populate('subject', 'name')
      .sort('-createdAt')
      .limit(10);

    const upcomingAssignments = await Assignment.find({
      dueDate: { $gte: new Date() },
      formLevel: { $in: children.map(c => c.profile.grade) }
    })
      .populate('subject', 'name')
      .select('title dueDate formLevel subject')
      .sort('dueDate')
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        children,
        recentProgress,
        upcomingAssignments,
        summary: {
          totalChildren: children.length,
          averagePerformance: calculateAveragePerformance(children),
          assignmentsDue: upcomingAssignments.length
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Link student to parent
// @route   POST /api/v1/parent/link-student
// @access  Private (Parent)
exports.linkStudent = async (req, res, next) => {
  try {
    const { studentEmail, studentAdmissionNumber, relationship } = req.body;

    // Find student
    const student = await User.findOne({
      email: studentEmail,
      'profile.admissionNumber': studentAdmissionNumber,
      role: 'student'
    });

    if (!student) {
      return next(new ErrorResponse('Student not found. Please check the email and admission number.', 404));
    }

    // Check if already linked
    const existingLink = await ParentStudent.findOne({
      parent: req.user.id,
      student: student._id
    });

    if (existingLink) {
      return next(new ErrorResponse('Student is already linked to your account', 400));
    }

    // Create verification code
    const verificationCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const parentStudent = await ParentStudent.create({
      parent: req.user.id,
      student: student._id,
      relationship,
      verificationCode,
      verificationStatus: 'pending'
    });

    // In a real application, you would send the verification code to the student/school
    // For now, we'll return it in the response for testing

    res.status(201).json({
      success: true,
      data: {
        message: 'Student linked successfully. Verification required.',
        verificationCode, // Remove this in production
        student: {
          name: student.name,
          grade: student.profile.grade,
          school: student.profile.school
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify student linkage
// @route   POST /api/v1/parent/verify-link
// @access  Private (Parent)
exports.verifyLink = async (req, res, next) => {
  try {
    const { studentId, verificationCode } = req.body;

    const parentStudent = await ParentStudent.findOne({
      parent: req.user.id,
      student: studentId,
      verificationCode
    });

    if (!parentStudent) {
      return next(new ErrorResponse('Invalid verification code', 400));
    }

    parentStudent.verificationStatus = 'verified';
    parentStudent.verificationCode = null;
    await parentStudent.save();

    res.status(200).json({
      success: true,
      data: {
        message: 'Student verification successful',
        studentId
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get child progress
// @route   GET /api/v1/parent/children/:childId/progress
// @access  Private (Parent)
exports.getChildProgress = async (req, res, next) => {
  try {
    const { childId } = req.params;

    // Verify parent has access to this child
    const parentStudent = await ParentStudent.findOne({
      parent: req.user.id,
      student: childId,
      verificationStatus: 'verified'
    });

    if (!parentStudent) {
      return next(new ErrorResponse('Not authorized to view this child\'s progress', 403));
    }

    const child = await User.findById(childId)
      .select('name profile progress ranking subjects');

    const progress = await Progress.find({ student: childId })
      .populate('subject', 'name')
      .sort('-createdAt');

    const assignments = await Assignment.find({
      'submissions.student': childId
    })
      .populate('subject', 'name')
      .select('title dueDate submissions maxPoints');

    const recentQuizzes = await Quiz.find({
      'attempts.student': childId
    })
      .select('title topic formLevel attempts')
      .sort('-createdAt')
      .limit(10);

    const performanceSummary = {
      overallAverage: child.progress.averageScore,
      subjectAverages: calculateSubjectAverages(progress),
      attendance: calculateAttendance(childId), // This would come from attendance records
      behavior: getBehaviorReports(childId) // This would come from behavior records
    };

    res.status(200).json({
      success: true,
      data: {
        child,
        progress,
        assignments: assignments.map(assignment => ({
          _id: assignment._id,
          title: assignment.title,
          dueDate: assignment.dueDate,
          submission: assignment.submissions.find(sub => 
            sub.student.toString() === childId
          ),
          maxPoints: assignment.maxPoints,
          subject: assignment.subject
        })),
        recentQuizzes,
        performanceSummary
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get child concerns
// @route   GET /api/v1/parent/children/:childId/concerns
// @access  Private (Parent)
exports.getChildConcerns = async (req, res, next) => {
  try {
    const { childId } = req.params;

    // Verify parent has access
    const parentStudent = await ParentStudent.findOne({
      parent: req.user.id,
      student: childId,
      verificationStatus: 'verified'
    });

    if (!parentStudent) {
      return next(new ErrorResponse('Not authorized', 403));
    }

    const concerns = await generateChildConcerns(childId);

    res.status(200).json({
      success: true,
      data: concerns
    });
  } catch (error) {
    next(error);
  }
};

// Add to parent.js controller

// @desc    Get upcoming assignments for parent's children
// @route   GET /api/v1/parent/upcoming-assignments
// @access  Private (Parent)
exports.getUpcomingAssignments = async (req, res, next) => {
  try {
    const parentId = req.user.id;

    // Get linked children
    const childrenRelations = await ParentStudent.find({ 
      parent: parentId, 
      verificationStatus: 'verified' 
    }).populate('student', 'profile.grade');

    const childrenGrades = childrenRelations.map(rel => rel.student.profile.grade);
    const childrenIds = childrenRelations.map(rel => rel.student._id);

    // Get assignments for children's grades that are due in next 7 days
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    const assignments = await Assignment.find({
      formLevel: { $in: childrenGrades },
      dueDate: { $lte: nextWeek, $gte: new Date() },
      isPublished: true
    })
      .populate('subject', 'name')
      .select('title dueDate formLevel subject maxPoints')
      .sort('dueDate')
      .limit(10);

    res.status(200).json({
      success: true,
      count: assignments.length,
      data: assignments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent progress for parent's children
// @route   GET /api/v1/parent/recent-progress
// @access  Private (Parent)
exports.getRecentProgress = async (req, res, next) => {
  try {
    const parentId = req.user.id;

    // Get linked children
    const childrenRelations = await ParentStudent.find({ 
      parent: parentId, 
      verificationStatus: 'verified' 
    }).populate('student', 'name profile.avatar');

    const childrenIds = childrenRelations.map(rel => rel.student._id);

    const progress = await Progress.find({ 
      student: { $in: childrenIds } 
    })
      .populate('student', 'name profile.avatar')
      .populate('subject', 'name')
      .sort('-createdAt')
      .limit(10);

    res.status(200).json({
      success: true,
      count: progress.length,
      data: progress
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get parent concerns
// @route   GET /api/v1/parent/concerns
// @access  Private (Parent)
exports.getConcerns = async (req, res, next) => {
  try {
    const parentId = req.user.id;

    // Get linked children
    const childrenRelations = await ParentStudent.find({ 
      parent: parentId, 
      verificationStatus: 'verified' 
    }).populate('student', 'name progress profile.grade');

    const concerns = [];

    for (const relation of childrenRelations) {
      const child = relation.student;
      
      // Academic concerns
      if (child.progress.averageScore < 50) {
        concerns.push({
          type: 'academic',
          level: 'high',
          title: `Low Performance - ${child.name}`,
          description: `${child.name}'s average score is ${child.progress.averageScore}%, which is below the passing grade.`,
          suggestion: 'Consider additional tutoring and review study habits.',
          student: child.name,
          metric: `${child.progress.averageScore}% average`
        });
      } else if (child.progress.averageScore < 70) {
        concerns.push({
          type: 'academic',
          level: 'medium',
          title: `Average Performance - ${child.name}`,
          description: `${child.name} is performing at an average level (${child.progress.averageScore}%). There is room for improvement.`,
          suggestion: 'Encourage consistent study routine and provide support.',
          student: child.name,
          metric: `${child.progress.averageScore}% average`
        });
      }

      // Add more concern logic as needed (attendance, behavior, etc.)
    }

    res.status(200).json({
      success: true,
      count: concerns.length,
      data: concerns
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Contact teacher
// @route   POST /api/v1/parent/contact-teacher
// @access  Private (Parent)
exports.contactTeacher = async (req, res, next) => {
  try {
    const { childId, teacherId, subject, message } = req.body;

    // Verify parent has access to child
    const parentStudent = await ParentStudent.findOne({
      parent: req.user.id,
      student: childId,
      verificationStatus: 'verified'
    });

    if (!parentStudent) {
      return next(new ErrorResponse('Not authorized', 403));
    }

    // Create notification for teacher
    const notification = await Notification.create({
      user: teacherId,
      title: 'Parent Contact Request',
      message: `Parent ${req.user.name} has sent a message regarding ${subject}: ${message}`,
      type: 'general',
      priority: 'medium',
      metadata: {
        parentId: req.user.id,
        childId,
        subject,
        contactMethod: 'in-app'
      }
    });

    res.status(200).json({
      success: true,
      data: {
        message: 'Message sent to teacher successfully',
        notificationId: notification._id
      }
    });
  } catch (error) {
    next(error);
  }
};

// Helper functions
const calculateAveragePerformance = (children) => {
  if (children.length === 0) return 0;
  const total = children.reduce((sum, child) => sum + child.progress.averageScore, 0);
  return total / children.length;
};

const calculateSubjectAverages = (progress) => {
  const subjectMap = {};
  
  progress.forEach(item => {
    if (!subjectMap[item.subject.name]) {
      subjectMap[item.subject.name] = {
        totalScore: 0,
        count: 0
      };
    }
    subjectMap[item.subject.name].totalScore += item.score || 0;
    subjectMap[item.subject.name].count += 1;
  });

  return Object.keys(subjectMap).map(subject => ({
    subject,
    average: subjectMap[subject].totalScore / subjectMap[subject].count
  }));
};

const calculateAttendance = async (childId) => {
  // This would query attendance records
  return {
    present: 45,
    absent: 2,
    late: 3,
    percentage: 90
  };
};

const getBehaviorReports = async (childId) => {
  // This would query behavior records
  return {
    positive: 5,
    negative: 1,
    lastIncident: '2024-01-15',
    overall: 'Good'
  };
};

const generateChildConcerns = async (childId) => {
  const child = await User.findById(childId);
  const progress = await Progress.find({ student: childId });
  
  const concerns = [];

  // Academic concerns
  if (child.progress.averageScore < 50) {
    concerns.push({
      type: 'academic',
      level: 'high',
      title: 'Low Overall Performance',
      description: `Average score is ${child.progress.averageScore}. Consider additional support.`,
      suggestion: 'Schedule extra study time and consider tutoring'
    });
  }

  // Attendance concerns
  const attendance = await calculateAttendance(childId);
  if (attendance.percentage < 80) {
    concerns.push({
      type: 'attendance',
      level: 'medium',
      title: 'Attendance Issues',
      description: `Attendance rate is ${attendance.percentage}%`,
      suggestion: 'Discuss importance of regular attendance'
    });
  }

  // Subject-specific concerns
  const weakSubjects = progress.filter(p => p.score < 50);
  weakSubjects.forEach(subject => {
    concerns.push({
      type: 'subject',
      level: 'medium',
      title: `Struggling with ${subject.subject.name}`,
      description: `Score: ${subject.score}`,
      suggestion: `Focus on ${subject.subject.name} during study time`
    });
  });

  return concerns;
};