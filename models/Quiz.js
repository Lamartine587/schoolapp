const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  options: [{
    type: String,
    required: true
  }],
  correctAnswer: {
    type: Number,
    required: true
  },
  explanation: String,
  points: {
    type: Number,
    default: 1
  },
  topic: String,
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  }
});

const attemptSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  answers: [Number],
  score: Number,
  timeSpent: Number, // in minutes
  completedAt: {
    type: Date,
    default: Date.now
  },
  questionAnalysis: [{
    questionIndex: Number,
    isCorrect: Boolean,
    timeSpent: Number
  }]
});

const quizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: String,
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  topic: String,
  formLevel: {
    type: String,
    enum: ['Form 1', 'Form 2', 'Form 3', 'Form 4'],
    required: true
  },
  questions: [questionSchema],
  timeLimit: Number, // in minutes
  passingScore: {
    type: Number,
    default: 50
  },
  maxAttempts: {
    type: Number,
    default: 1
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  attempts: [attemptSchema],
  averageScore: Number,
  totalAttempts: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Calculate average score before saving
quizSchema.pre('save', function(next) {
  if (this.attempts.length > 0) {
    const totalScore = this.attempts.reduce((sum, attempt) => sum + attempt.score, 0);
    this.averageScore = totalScore / this.attempts.length;
    this.totalAttempts = this.attempts.length;
  }
  next();
});

module.exports = mongoose.model('Quiz', quizSchema);