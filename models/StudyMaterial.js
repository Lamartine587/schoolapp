const mongoose = require('mongoose');

const studyMaterialSchema = new mongoose.Schema({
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
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  formLevel: {
    type: String,
    enum: ['Form 1', 'Form 2', 'Form 3', 'Form 4'],
    required: true
  },
  topic: String,
  materialType: {
    type: String,
    enum: ['past_paper', 'notes', 'textbook', 'video', 'presentation', 'worksheet', 'other'],
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileName: String,
  fileSize: Number,
  fileType: String,
  thumbnail: String,
  year: Number,
  term: {
    type: String,
    enum: ['Term 1', 'Term 2', 'Term 3']
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  downloadCount: {
    type: Number,
    default: 0
  },
  tags: [String],
  accessLevel: {
    type: String,
    enum: ['public', 'school', 'class', 'private'],
    default: 'school'
  }
}, {
  timestamps: true
});

studyMaterialSchema.index({ subject: 1, formLevel: 1 });
studyMaterialSchema.index({ materialType: 1 });
studyMaterialSchema.index({ teacher: 1, createdAt: -1 });

module.exports = mongoose.model('StudyMaterial', studyMaterialSchema);