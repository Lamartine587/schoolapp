const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: String,
  content: {
    type: String,
    required: true
  },
  videoUrl: String,
  duration: Number, // in minutes
  order: Number,
  isFree: {
    type: Boolean,
    default: false
  }
});

const subjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    enum: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science']
  },
  description: String,
  image: String,
  formLevel: {
    type: String,
    enum: ['Form 1', 'Form 2', 'Form 3', 'Form 4'],
    required: true
  },
  topics: [topicSchema],
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Subject', subjectSchema);