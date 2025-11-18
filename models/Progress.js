const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema({
  quiz: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz'
  },
  score: Number,
  totalQuestions: Number,
  correctAnswers: Number,
  completedAt: Date,
  timeSpent: Number,
  passed: Boolean
});

const assignmentResultSchema = new mongoose.Schema({
  assignment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment'
  },
  score: Number,
  maxPoints: Number,
  submittedAt: Date,
  gradedAt: Date,
  feedback: String,
  status: {
    type: String,
    enum: ['submitted', 'graded', 'late', 'missing'],
    default: 'submitted'
  }
});

const progressSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  topic: {
    type: String,
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  },
  score: Number,
  timeSpent: Number, // in minutes
  quizResults: [quizResultSchema],
  assignmentResults: [assignmentResultSchema],
  lastAccessed: {
    type: Date,
    default: Date.now
  },
  performanceTrend: [{
    date: Date,
    score: Number,
    type: {
      type: String,
      enum: ['quiz', 'assignment', 'test']
    }
  }]
}, {
  timestamps: true
});

progressSchema.index({ student: 1, subject: 1 });
progressSchema.index({ student: 1, lastAccessed: -1 });

module.exports = mongoose.model('Progress', progressSchema);