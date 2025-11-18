const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: String,
  content: String,
  videoUrl: String,
  duration: Number, // in minutes
  order: Number,
  isFree: {
    type: Boolean,
    default: false
  },
  resources: [{
    title: String,
    type: {
      type: String,
      enum: ['pdf', 'video', 'document', 'presentation', 'link']
    },
    url: String,
    description: String
  }]
});

const subjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    enum: [
      'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science',
      'English', 'Kiswahili', 'History', 'Geography', 'Business Studies',
      'Agriculture', 'Art', 'Music', 'Religious Education'
    ]
  },
  description: String,
  image: String,
  formLevel: {
    type: String,
    enum: ['Form 1', 'Form 2', 'Form 3', 'Form 4'],
    required: true
  },
  syllabus: String,
  topics: [topicSchema],
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  studentCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

subjectSchema.index({ formLevel: 1, name: 1 });

module.exports = mongoose.model('Subject', subjectSchema);