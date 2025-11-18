const Quiz = require('../models/Quiz');
const Progress = require('../models/Progress');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all quizzes
// @route   GET /api/v1/quizzes
// @access  Public
exports.getQuizzes = async (req, res, next) => {
  try {
    let query = { isActive: true };

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    query = { ...query, ...JSON.parse(queryStr) };

    // If student, show only their form level
    if (req.user && req.user.role === 'student') {
      query.formLevel = req.user.profile.grade;
    }

    let quizzesQuery = Quiz.find(query)
      .populate('subject', 'name formLevel image')
      .populate('createdBy', 'name profile.avatar');

    // Select Fields
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      quizzesQuery = quizzesQuery.select(fields);
    }

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      quizzesQuery = quizzesQuery.sort(sortBy);
    } else {
      quizzesQuery = quizzesQuery.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const total = await Quiz.countDocuments(query);

    quizzesQuery = quizzesQuery.skip(startIndex).limit(limit);

    const quizzes = await quizzesQuery;

    res.status(200).json({
      success: true,
      count: quizzes.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: quizzes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single quiz
// @route   GET /api/v1/quizzes/:id
// @access  Public
exports.getQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('subject', 'name formLevel description')
      .populate('createdBy', 'name profile.avatar profile.school');

    if (!quiz) {
      return next(new ErrorResponse('Quiz not found', 404));
    }

    // If student has attempted, include their attempt
    if (req.user && req.user.role === 'student') {
      const studentAttempt = quiz.attempts.find(
        attempt => attempt.student.toString() === req.user.id
      );
      quiz._doc.studentAttempt = studentAttempt || null;
    }

    res.status(200).json({
      success: true,
      data: quiz
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new quiz
// @route   POST /api/v1/quizzes
// @access  Private (Teacher/Admin)
exports.createQuiz = async (req, res, next) => {
  try {
    req.body.createdBy = req.user.id;

    if (!req.body.questions || req.body.questions.length === 0) {
      return next(new ErrorResponse('Please add at least one question', 400));
    }

    // Validate each question
    req.body.questions.forEach((question, index) => {
      if (!question.question || question.question.trim() === '') {
        return next(new ErrorResponse(`Question ${index + 1} text is required`, 400));
      }
      if (!question.options || question.options.length < 2) {
        return next(new ErrorResponse(`Question ${index + 1} must have at least 2 options`, 400));
      }
      if (question.correctAnswer === undefined || question.correctAnswer === null) {
        return next(new ErrorResponse(`Question ${index + 1} must have a correct answer`, 400));
      }
      if (question.correctAnswer < 0 || question.correctAnswer >= question.options.length) {
        return next(new ErrorResponse(`Question ${index + 1} correct answer is invalid`, 400));
      }
    });

    const quiz = await Quiz.create(req.body);

    const populatedQuiz = await Quiz.findById(quiz._id)
      .populate('subject', 'name formLevel')
      .populate('createdBy', 'name profile.avatar');

    res.status(201).json({
      success: true,
      data: populatedQuiz
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update quiz
// @route   PUT /api/v1/quizzes/:id
// @access  Private (Teacher/Admin)
exports.updateQuiz = async (req, res, next) => {
  try {
    let quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return next(new ErrorResponse('Quiz not found', 404));
    }

    // Make sure user is quiz owner or admin
    if (quiz.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse('Not authorized to update this quiz', 403));
    }

    // Validate questions if provided
    if (req.body.questions) {
      req.body.questions.forEach((question, index) => {
        if (!question.question || question.question.trim() === '') {
          return next(new ErrorResponse(`Question ${index + 1} text is required`, 400));
        }
        if (!question.options || question.options.length < 2) {
          return next(new ErrorResponse(`Question ${index + 1} must have at least 2 options`, 400));
        }
        if (question.correctAnswer === undefined || question.correctAnswer === null) {
          return next(new ErrorResponse(`Question ${index + 1} must have a correct answer`, 400));
        }
        if (question.correctAnswer < 0 || question.correctAnswer >= question.options.length) {
          return next(new ErrorResponse(`Question ${index + 1} correct answer is invalid`, 400));
        }
      });
    }

    quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    })
      .populate('subject', 'name formLevel')
      .populate('createdBy', 'name profile.avatar');

    res.status(200).json({
      success: true,
      data: quiz
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete quiz
// @route   DELETE /api/v1/quizzes/:id
// @access  Private (Teacher/Admin)
exports.deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return next(new ErrorResponse('Quiz not found', 404));
    }

    // Make sure user is quiz owner or admin
    if (quiz.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse('Not authorized to delete this quiz', 403));
    }

    await Quiz.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit quiz answers
// @route   POST /api/v1/quizzes/:id/submit
// @access  Private
exports.submitQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return next(new ErrorResponse('Quiz not found', 404));
    }

    const { answers, timeSpent } = req.body;

    if (!answers || !Array.isArray(answers) || answers.length !== quiz.questions.length) {
      return next(new ErrorResponse('Please provide answers for all questions', 400));
    }

    // Check if student has already attempted
    const existingAttempt = quiz.attempts.find(
      attempt => attempt.student.toString() === req.user.id
    );

    if (existingAttempt && quiz.maxAttempts <= quiz.attempts.filter(
      a => a.student.toString() === req.user.id
    ).length) {
      return next(new ErrorResponse('Maximum attempts reached for this quiz', 400));
    }

    let score = 0;
    const questionAnalysis = [];

    quiz.questions.forEach((question, index) => {
      const userAnswer = answers[index];
      const isCorrect = question.correctAnswer === userAnswer;
      
      if (isCorrect) {
        score += question.points || 1;
      }
      
      questionAnalysis.push({
        questionIndex: index,
        isCorrect,
        timeSpent: timeSpent ? timeSpent / quiz.questions.length : 0
      });
    });

    const totalPoints = quiz.questions.reduce((acc, q) => acc + (q.points || 1), 0);
    const percentage = Math.round((score / totalPoints) * 100);
    const passed = percentage >= quiz.passingScore;

    // Add attempt to quiz
    quiz.attempts.push({
      student: req.user.id,
      answers,
      score: percentage,
      timeSpent: timeSpent || 0,
      questionAnalysis,
      completedAt: new Date()
    });

    await quiz.save();

    // Save progress
    const progress = await Progress.findOneAndUpdate(
      { student: req.user.id, subject: quiz.subject },
      {
        $push: {
          quizResults: {
            quiz: quiz._id,
            score: percentage,
            totalQuestions: quiz.questions.length,
            correctAnswers: score,
            completedAt: new Date(),
            timeSpent: timeSpent || 0,
            passed
          },
          performanceTrend: {
            date: new Date(),
            score: percentage,
            type: 'quiz'
          }
        },
        lastAccessed: new Date()
      },
      { new: true, upsert: true }
    );

    // Update user's overall progress
    await User.findByIdAndUpdate(req.user.id, {
      $inc: {
        'progress.quizzesTaken': 1,
        'progress.totalStudyTime': timeSpent || 30
      }
    });

    res.status(200).json({
      success: true,
      data: {
        score: percentage,
        totalQuestions: quiz.questions.length,
        correctAnswers: score,
        passed,
        timeSpent: timeSpent || 0,
        performance: getPerformanceFeedback(percentage),
        attemptId: quiz.attempts[quiz.attempts.length - 1]._id
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get quiz analytics
// @route   GET /api/v1/quizzes/:id/analytics
// @access  Private (Teacher/Admin)
exports.getQuizAnalytics = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('attempts.student', 'name profile.avatar profile.grade profile.school');
    
    if (!quiz) {
      return next(new ErrorResponse('Quiz not found', 404));
    }

    if (quiz.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse('Not authorized to view analytics for this quiz', 403));
    }

    const analytics = {
      totalAttempts: quiz.attempts.length,
      averageScore: quiz.averageScore || 0,
      passingRate: quiz.attempts.length > 0 ?
        Math.round((quiz.attempts.filter(a => a.score >= quiz.passingScore).length / quiz.attempts.length) * 100) : 0,
      topPerformers: quiz.attempts
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
        .map(attempt => ({
          student: attempt.student,
          score: attempt.score,
          completedAt: attempt.completedAt
        })),
      questionStats: calculateQuestionStats(quiz),
      timeAnalysis: {
        averageTime: quiz.attempts.length > 0 ?
          Math.round(quiz.attempts.reduce((sum, a) => sum + a.timeSpent, 0) / quiz.attempts.length) : 0,
        fastestTime: quiz.attempts.length > 0 ?
          Math.min(...quiz.attempts.map(a => a.timeSpent)) : 0,
        slowestTime: quiz.attempts.length > 0 ?
          Math.max(...quiz.attempts.map(a => a.timeSpent)) : 0
      }
    };

    res.status(200).json({
      success: true,
      data: analytics
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get quizzes by subject
// @route   GET /api/v1/quizzes/subject/:subjectId
// @access  Public
exports.getQuizzesBySubject = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({ 
      subject: req.params.subjectId,
      isActive: true 
    })
      .populate('subject', 'name formLevel')
      .populate('createdBy', 'name profile.avatar')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: quizzes.length,
      data: quizzes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get quizzes by grade level
// @route   GET /api/v1/quizzes/grade/:grade
// @access  Public
exports.getQuizzesByGrade = async (req, res, next) => {
  try {
    const { grade } = req.params;
    const validGrades = ['Form 1', 'Form 2', 'Form 3', 'Form 4'];
    
    if (!validGrades.includes(grade)) {
      return next(new ErrorResponse('Invalid grade level', 400));
    }

    const quizzes = await Quiz.find({ 
      formLevel: grade,
      isActive: true 
    })
      .populate('subject', 'name formLevel')
      .populate('createdBy', 'name profile.avatar')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: quizzes.length,
      data: quizzes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search quizzes
// @route   GET /api/v1/quizzes/search
// @access  Public
exports.searchQuizzes = async (req, res, next) => {
  try {
    const { q, subject, grade, topic } = req.query;
    
    let query = { isActive: true };

    if (q) {
      query.$or = [
        { title: { $regex: q, $options: 'i' } },
        { topic: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } }
      ];
    }

    if (subject) {
      query.subject = subject;
    }

    if (grade) {
      query.formLevel = grade;
    }

    if (topic) {
      query.topic = { $regex: topic, $options: 'i' };
    }

    const quizzes = await Quiz.find(query)
      .populate('subject', 'name formLevel')
      .populate('createdBy', 'name profile.avatar')
      .sort('-createdAt')
      .limit(20);

    res.status(200).json({
      success: true,
      count: quizzes.length,
      data: quizzes
    });
  } catch (error) {
    next(error);
  }
};

// Helper functions
const getPerformanceFeedback = (score) => {
  if (score >= 90) return { level: 'Excellent', message: 'Outstanding performance! Keep up the great work!' };
  if (score >= 80) return { level: 'Very Good', message: 'Great job! You have a strong understanding of the topic.' };
  if (score >= 70) return { level: 'Good', message: 'Good work! Review the missed questions to improve further.' };
  if (score >= 60) return { level: 'Average', message: 'Not bad! Focus on the areas you found challenging.' };
  if (score >= 50) return { level: 'Below Average', message: 'You passed, but need more practice. Review the material.' };
  return { level: 'Needs Improvement', message: 'Keep studying! Focus on the fundamentals and try again.' };
};

const calculateQuestionStats = (quiz) => {
  return quiz.questions.map((question, index) => {
    const attempts = quiz.attempts.length;
    const correctAnswers = quiz.attempts.filter(attempt => 
      attempt.questionAnalysis[index]?.isCorrect
    ).length;
    
    const correctRate = attempts > 0 ? (correctAnswers / attempts) * 100 : 0;
    
    return {
      questionIndex: index,
      question: question.question.substring(0, 50) + '...',
      correctRate: Math.round(correctRate),
      difficulty: correctRate >= 70 ? 'Easy' : correctRate >= 40 ? 'Moderate' : 'Hard'
    };
  });
};