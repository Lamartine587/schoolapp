const mongoose = require('mongoose');

const parentStudentSchema = new mongoose.Schema({
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  relationship: {
    type: String,
    enum: ['Father', 'Mother', 'Guardian', 'Other'],
    required: true
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  verificationCode: String,
  canViewProgress: {
    type: Boolean,
    default: true
  },
  canReceiveNotifications: {
    type: Boolean,
    default: true
  },
  restrictions: [{
    type: String,
    enum: ['academic', 'behavioral', 'attendance', 'financial']
  }]
}, {
  timestamps: true
});

parentStudentSchema.index({ parent: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('ParentStudent', parentStudentSchema);