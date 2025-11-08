const Quiz = require('../models/Quiz');
const Progress = require('../models/Progress');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all quizzes
// @route   GET /api/v1/quizzes
// @access  Public
exports.getQuizzes = async (req, res, next) => {
  try {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];

    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);

    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Finding resource
    query = Quiz.find(JSON.parse(queryStr))
      .populate('subject', 'name formLevel image')
      .populate('createdBy', 'name profile.avatar');

    // Select Fields
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      query = query.select(fields);
    }

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Quiz.countDocuments(JSON.parse(queryStr));

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const quizzes = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: quizzes.length,
      pagination,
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
    // Add logged in user to req.body
    req.body.createdBy = req.user.id;

    // Validate questions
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

    // Populate the created quiz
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

    const { answers, timeSpent } = req.body; // timeSpent in minutes

    if (!answers || !Array.isArray(answers) || answers.length !== quiz.questions.length) {
      return next(new ErrorResponse('Please provide answers for all questions', 400));
    }

    let score = 0;
    const results = [];
    const questionAnalysis = [];

    quiz.questions.forEach((question, index) => {
      const userAnswer = answers[index];
      const isCorrect = question.correctAnswer === userAnswer;
      
      if (isCorrect) {
        score += question.points || 1;
      }
      
      results.push({
        question: question.question,
        userAnswer: userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        explanation: question.explanation
      });

      questionAnalysis.push({
        questionId: question._id,
        topic: question.topic || quiz.topic,
        isCorrect,
        timeSpent: timeSpent ? timeSpent / quiz.questions.length : 0 // approximate per question
      });
    });

    const totalPoints = quiz.questions.reduce((acc, q) => acc + (q.points || 1), 0);
    const percentage = Math.round((score / totalPoints) * 100);
    const passed = percentage >= quiz.passingScore;

    // Save progress
    const progress = await Progress.create({
      student: req.user.id,
      subject: quiz.subject,
      topic: quiz.topic,
      completed: true,
      score: percentage,
      timeSpent: timeSpent || 0,
      quizResults: [{
        quiz: quiz._id,
        score: percentage,
        totalQuestions: quiz.questions.length,
        correctAnswers: score,
        passed: passed,
        completedAt: new Date(),
        questionAnalysis: questionAnalysis
      }]
    });

    // Update user's overall progress and ranking
    const user = await User.findById(req.user.id);
    
    // Calculate new average score
    const totalQuizzes = user.progress.quizzesTaken + 1;
    const newAverageScore = Math.round(
      (user.progress.averageScore * user.progress.quizzesTaken + percentage) / totalQuizzes
    );

    await User.findByIdAndUpdate(req.user.id, {
      $inc: {
        'progress.quizzesTaken': 1,
        'progress.totalStudyTime': timeSpent || 30,
        'progress.totalLessonsCompleted': 0.3 // weight for quiz completion
      },
      $set: {
        'progress.averageScore': newAverageScore
      }
    });

    // Update streak and ranking
    await user.updateStreak();
    await user.updateRanking();

    // Check for badges
    await checkAndAwardBadges(user._id, percentage, quiz);

    res.status(200).json({
      success: true,
      data: {
        score: percentage,
        totalQuestions: quiz.questions.length,
        correctAnswers: score,
        passed: passed,
        timeSpent: timeSpent || 0,
        performance: getPerformanceFeedback(percentage),
        results: results,
        progressId: progress._id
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
    const quiz = await Quiz.findById(req.params.id);
    
    if (!quiz) {
      return next(new ErrorResponse('Quiz not found', 404));
    }

    // Make sure user is quiz owner or admin
    if (quiz.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse('Not authorized to view analytics for this quiz', 403));
    }

    // Get all progress records for this quiz
    const quizProgress = await Progress.find({
      'quizResults.quiz': quiz._id
    })
      .populate('student', 'name profile.avatar profile.grade profile.school')
      .select('student score completedAt quizResults');

    const analytics = {
      totalAttempts: quizProgress.length,
      averageScore: quizProgress.length > 0 ? 
        Math.round(quizProgress.reduce((acc, curr) => acc + curr.score, 0) / quizProgress.length) : 0,
      passingRate: quizProgress.length > 0 ?
        Math.round((quizProgress.filter(p => p.score >= quiz.passingScore).length / quizProgress.length) * 100) : 0,
      difficultyAnalysis: analyzeQuizDifficulty(quiz, quizProgress),
      topPerformers: quizProgress
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
        .map(p => ({
          student: p.student,
          score: p.score,
          completedAt: p.completedAt
        })),
      questionStats: calculateQuestionStats(quiz, quizProgress)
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

// Helper Functions

const getPerformanceFeedback = (score) => {
  if (score >= 90) return { level: 'Excellent', message: 'Outstanding performance! Keep up the great work!' };
  if (score >= 80) return { level: 'Very Good', message: 'Great job! You have a strong understanding of the topic.' };
  if (score >= 70) return { level: 'Good', message: 'Good work! Review the missed questions to improve further.' };
  if (score >= 60) return { level: 'Average', message: 'Not bad! Focus on the areas you found challenging.' };
  if (score >= 50) return { level: 'Below Average', message: 'You passed, but need more practice. Review the material.' };
  return { level: 'Needs Improvement', message: 'Keep studying! Focus on the fundamentals and try again.' };
};

const analyzeQuizDifficulty = (quiz, progress) => {
  if (progress.length === 0) {
    return { level: 'Unknown', message: 'No attempts yet' };
  }

  const avgScore = progress.reduce((acc, curr) => acc + curr.score, 0) / progress.length;
  
  if (avgScore >= 80) return { level: 'Easy', avgScore: Math.round(avgScore) };
  if (avgScore >= 60) return { level: 'Moderate', avgScore: Math.round(avgScore) };
  if (avgScore >= 40) return { level: 'Challenging', avgScore: Math.round(avgScore) };
  return { level: 'Difficult', avgScore: Math.round(avgScore) };
};

const calculateQuestionStats = (quiz, progress) => {
  return quiz.questions.map((question, index) => {
    const attempts = progress.length;
    const correctAnswers = progress.filter(p => 
      p.quizResults[0].questionAnalysis[index]?.isCorrect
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

const checkAndAwardBadges = async (userId, score, quiz) => {
  const user = await User.findById(userId);
  const badges = [];

  // Perfect Score Badge
  if (score === 100) {
    badges.push({
      name: 'Perfect Score',
      icon: '⭐',
      earnedAt: new Date(),
      description: `Scored 100% on ${quiz.title}`
    });
  }

  // First Quiz Badge
  if (user.progress.quizzesTaken === 0) {
    badges.push({
      name: 'First Quiz',
      icon: '🎯',
      earnedAt: new Date(),
      description: 'Completed your first quiz'
    });
  }

  // Streak Badges
  if (user.ranking.streak.current >= 7) {
    badges.push({
      name: 'Weekly Warrior',
      icon: '🔥',
      earnedAt: new Date(),
      description: '7-day study streak'
    });
  }

  // Add badges to user
  if (badges.length > 0) {
    await User.findByIdAndUpdate(userId, {
      $push: { 'ranking.badges': { $each: badges } }
    });
  }
};