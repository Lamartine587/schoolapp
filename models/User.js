const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6
  },
  role: {
    type: String,
    enum: ['student', 'teacher', 'admin'],
    default: 'student'
  },
  
  // Enhanced Profile Fields
  profile: {
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other']
    },
    phone: String,
    address: {
      county: String,
      subCounty: String,
      village: String
    },
    school: {
      type: String,
      required: true
    },
    schoolCode: String,
    admissionNumber: String,
    grade: {
      type: String,
      enum: ['Form 1', 'Form 2', 'Form 3', 'Form 4'],
      required: function() { return this.role === 'student'; }
    },
    avatar: {
      type: String,
      default: 'default_avatar.png'
    },
    bio: {
      type: String,
      maxlength: 500
    },
    academicInterests: [String],
    careerAspirations: [String]
  },

  // Academic Performance & Ranking
  ranking: {
    overallScore: { type: Number, default: 0 },
    scienceScore: { type: Number, default: 0 },
    mathematicsScore: { type: Number, default: 0 },
    rank: Number,
    previousRank: Number,
    badges: [{
      name: String,
      icon: String,
      earnedAt: Date,
      description: String
    }],
    streak: {
      current: { type: Number, default: 0 },
      longest: { type: Number, default: 0 },
      lastActive: Date
    }
  },

  subjects: [{
    type: String,
    enum: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science']
  }],
  
  isVerified: {
    type: Boolean,
    default: false
  },
  
  progress: {
    totalLessonsCompleted: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    totalStudyTime: { type: Number, default: 0 },
    quizzesTaken: { type: Number, default: 0 },
    assignmentsCompleted: { type: Number, default: 0 }
  },

  // Gemini AI Integration
  aiPreferences: {
    learningStyle: {
      type: String,
      enum: ['visual', 'auditory', 'kinesthetic', 'reading'],
      default: 'visual'
    },
    difficultyLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner'
    },
    aiTutorEnabled: {
      type: Boolean,
      default: true
    }
  },

  resetPasswordToken: String,
  resetPasswordExpire: Date
}, {
  timestamps: true
});

// Virtual for age calculation
userSchema.virtual('profile.age').get(function() {
  if (!this.profile.dateOfBirth) return null;
  const today = new Date();
  const birthDate = new Date(this.profile.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
});

// Update ranking method
userSchema.methods.updateRanking = async function() {
  const User = mongoose.model('User');
  
  // Calculate overall score based on progress
  this.ranking.overallScore = 
    (this.progress.averageScore * 0.6) + 
    (this.progress.totalLessonsCompleted * 2) + 
    (this.progress.quizzesTaken * 1.5) +
    (this.ranking.streak.current * 0.5);

  await this.save();

  // Update ranks for all students
  const students = await User.find({ role: 'student' })
    .sort({ 'ranking.overallScore': -1 });
  
  for (let i = 0; i < students.length; i++) {
    students[i].ranking.previousRank = students[i].ranking.rank;
    students[i].ranking.rank = i + 1;
    await students[i].save();
  }
};

// Update streak method
userSchema.methods.updateStreak = async function() {
  const today = new Date().toDateString();
  const lastActive = this.ranking.streak.lastActive?.toDateString();
  
  if (lastActive === today) return; // Already updated today
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toDateString();
  
  if (lastActive === yesterdayStr) {
    this.ranking.streak.current += 1;
  } else {
    this.ranking.streak.current = 1;
  }
  
  if (this.ranking.streak.current > this.ranking.streak.longest) {
    this.ranking.streak.longest = this.ranking.streak.current;
  }
  
  this.ranking.streak.lastActive = new Date();
  await this.save();
};

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Add method to get signed JWT token
userSchema.methods.getSignedJwtToken = function() {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};
// Add this method to the userSchema methods
userSchema.methods.getSignedJwtToken = function() {
    return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE,
    });
  };
  
  // Add this method for reset token
  userSchema.methods.getResetPasswordToken = function() {
    // Generate token
    const resetToken = crypto.randomBytes(20).toString('hex');
  
    // Hash token and set to resetPasswordToken field
    this.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');
  
    // Set expire
    this.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
  
    return resetToken;
  };

module.exports = mongoose.model('User', userSchema);