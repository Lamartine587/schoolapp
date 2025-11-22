const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  role: {
    type: String,
    enum: ['student', 'teacher', 'parent', 'admin'],
    default: 'student'
  },
  
  // Enhanced Profile Fields
  profile: {
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other', 'Prefer not to say']
    },
    phone: String,
    address: {
      county: String,
      subCounty: String,
      village: String
    },
    school: {
      type: String,
      required: [true, 'Please add a school name'],
      trim: true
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
    bio: String,
    subjects: [{
      type: String,
      enum: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'English', 'Kiswahili', 'History', 'Geography']
    }],
    // Teacher specific fields
    teacherId: String,
    department: String,
    qualifications: [String],
    yearsOfExperience: Number,
    // Parent specific fields
    parentId: String,
    occupation: String,
    relationship: {
      type: String,
      enum: ['Father', 'Mother', 'Guardian', 'Other']
    }
  },

  // Academic Performance & Ranking (for students)
  ranking: {
    overallScore: { type: Number, default: 0 },
    scienceScore: { type: Number, default: 0 },
    mathematicsScore: { type: Number, default: 0 },
    rank: { type: Number },
    previousRank: { type: Number },
    badges: [{
      name: String,
      icon: String,
      earnedAt: { type: Date, default: Date.now },
      description: String,
      category: {
        type: String,
        enum: ['academic', 'streak', 'quiz', 'participation', 'achievement'],
        default: 'achievement'
      },
      level: {
        type: String,
        enum: ['bronze', 'silver', 'gold', 'platinum'],
        default: 'bronze'
      }
    }],
    streak: {
      current: { type: Number, default: 0 },
      longest: { type: Number, default: 0 },
      lastActive: Date
    },
    lastRankUpdate: Date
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
    totalStudyTime: { type: Number, default: 0 }, // in minutes
    quizzesTaken: { type: Number, default: 0 },
    assignmentsCompleted: { type: Number, default: 0 },
    lastActivity: {
      type: Date,
      default: Date.now
    },
    weeklyGoal: {
      type: Number,
      default: 300 // minutes
    }
  },

  // Parent-Student relationships
  children: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    relationship: String,
    canViewProgress: { type: Boolean, default: true },
    canReceiveNotifications: { type: Boolean, default: true }
  }],

  // Teacher assignments and classes
  teachingSubjects: [{
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject'
    },
    class: String,
    formLevel: String
  }],

  // Study preferences
  studyPreferences: {
    preferredStudyTime: {
      morning: { type: Boolean, default: true },
      afternoon: { type: Boolean, default: true },
      evening: { type: Boolean, default: false },
      night: { type: Boolean, default: false }
    },
    studySessionLength: {
      type: Number,
      default: 45
    },
    breakLength: {
      type: Number,
      default: 15
    },
    notificationsEnabled: {
      type: Boolean,
      default: true
    },
    weeklyTarget: {
      type: Number,
      default: 5
    }
  },

  // Notification preferences
  notifications: {
    emailNotifications: { type: Boolean, default: true },
    pushNotifications: { type: Boolean, default: true },
    assignmentAlerts: { type: Boolean, default: true },
    quizAlerts: { type: Boolean, default: true },
    progressReports: { type: Boolean, default: true },
    gradeAlerts: { type: Boolean, default: true },
    behaviorAlerts: { type: Boolean, default: true },
    announcementAlerts: { type: Boolean, default: true }
  },

  // Account settings
  accountSettings: {
    privacyLevel: {
      type: String,
      enum: ['public', 'friends_only', 'private'],
      default: 'friends_only'
    },
    showProgress: {
      type: Boolean,
      default: true
    },
    showRanking: {
      type: Boolean,
      default: true
    },
    showProfile: {
      type: Boolean,
      default: true
    }
  },

  resetPasswordToken: String,
  resetPasswordExpire: Date,
  emailVerificationToken: String,
  emailVerificationExpire: Date,
  lastLogin: Date,
  loginCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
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

// Virtual for study goal progress
userSchema.virtual('progress.studyGoalProgress').get(function() {
  if (this.progress.weeklyGoal === 0) return 0;
  return Math.min(100, Math.round((this.progress.totalStudyTime / this.progress.weeklyGoal) * 100));
});

// Virtual for performance level
userSchema.virtual('performance.level').get(function() {
  const score = this.progress.averageScore;
  if (score >= 85) return 'excellent';
  if (score >= 70) return 'very good';
  if (score >= 60) return 'good';
  if (score >= 50) return 'average';
  return 'needs improvement';
});

// Virtual for performance message
userSchema.virtual('performance.message').get(function() {
  const level = this.performance.level;
  const messages = {
    'excellent': 'Outstanding performance! Keep up the great work!',
    'very good': 'Great job! You have a strong understanding of the material.',
    'good': 'Good work! Review the areas you found challenging.',
    'average': 'Not bad! Focus on improving your weaker subjects.',
    'needs improvement': 'Keep studying! Focus on the fundamentals.'
  };
  return messages[level] || 'Keep working hard!';
});

// Indexes for better performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ 'profile.grade': 1 });
userSchema.index({ 'ranking.overallScore': -1 });
userSchema.index({ 'ranking.streak.current': -1 });
userSchema.index({ 'progress.lastActivity': -1 });
userSchema.index({ emailVerificationToken: 1 });
userSchema.index({ resetPasswordToken: 1 });

// Pre-save middleware for password hashing
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-save middleware to update last login
userSchema.pre('save', function(next) {
  if (this.isModified('lastLogin') && this.lastLogin) {
    this.loginCount += 1;
  }
  next();
});

// Password comparison method
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// JWT token generation method
userSchema.methods.getSignedJwtToken = function() {
  return jwt.sign(
    { 
      id: this._id,
      role: this.role,
      email: this.email
    }, 
    process.env.JWT_SECRET, 
    {
      expiresIn: process.env.JWT_EXPIRE,
    }
  );
};

// Password reset token method
userSchema.methods.getResetPasswordToken = function() {
  // Generate token
  const resetToken = crypto.randomBytes(20).toString('hex');

  // Hash token and set to resetPasswordToken field
  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  // Set expire (30 minutes)
  this.resetPasswordExpire = Date.now() + 30 * 60 * 1000;

  return resetToken;
};

// Email verification token method
userSchema.methods.getEmailVerificationToken = function() {
  // Generate token
  const verificationToken = crypto.randomBytes(20).toString('hex');

  // Hash token and set to emailVerificationToken field
  this.emailVerificationToken = crypto
    .createHash('sha256')
    .update(verificationToken)
    .digest('hex');

  // Set expire (24 hours)
  this.emailVerificationExpire = Date.now() + 24 * 60 * 60 * 1000;

  return verificationToken;
};

// Method to verify email
userSchema.methods.verifyEmail = function(token) {
  // Hash token
  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  // Check if token matches and hasn't expired
  if (this.emailVerificationToken !== hashedToken) {
    return false;
  }

  if (this.emailVerificationExpire < Date.now()) {
    return false;
  }

  // Mark as verified and clear token
  this.isVerified = true;
  this.emailVerificationToken = undefined;
  this.emailVerificationExpire = undefined;

  return true;
};

// Method to check if user is recently active (logged in within last 30 days)
userSchema.methods.isRecentlyActive = function() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  return this.lastLogin && this.lastLogin > thirtyDaysAgo;
};

// Enhanced ranking method
userSchema.methods.updateRanking = async function() {
  const User = mongoose.model('User');
  
  if (this.role !== 'student') return;

  // Enhanced score calculation with weights
  this.ranking.overallScore = 
    (this.progress.averageScore * 0.4) + 
    (this.progress.totalLessonsCompleted * 1.5) + 
    (this.progress.quizzesTaken * 2) +
    (this.ranking.streak.current * 1) +
    (this.progress.assignmentsCompleted * 1.5) +
    (Math.min(this.progress.totalStudyTime / 10, 50));

  this.ranking.lastRankUpdate = new Date();
  await this.save();

  // Update ranks for all students (optimized)
  const students = await User.find({ role: 'student', isActive: true })
    .select('ranking.overallScore ranking.rank')
    .sort({ 'ranking.overallScore': -1 });
  
  const bulkOps = students.map((student, index) => ({
    updateOne: {
      filter: { _id: student._id },
      update: { 
        $set: { 
          'ranking.previousRank': student.ranking.rank,
          'ranking.rank': index + 1
        }
      }
    }
  }));

  if (bulkOps.length > 0) {
    await User.bulkWrite(bulkOps);
  }
};

// Enhanced streak method with timezone support
userSchema.methods.updateStreak = async function() {
  if (this.role !== 'student') return;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const lastActive = this.ranking.streak.lastActive ? 
    new Date(this.ranking.streak.lastActive.getFullYear(), this.ranking.streak.lastActive.getMonth(), this.ranking.streak.lastActive.getDate()) : 
    null;
  
  // If already updated today, return
  if (lastActive && lastActive.getTime() === today.getTime()) return;
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  if (lastActive && lastActive.getTime() === yesterday.getTime()) {
    // Consecutive day
    this.ranking.streak.current += 1;
  } else if (!lastActive || lastActive.getTime() < yesterday.getTime()) {
    // Streak broken or first time
    this.ranking.streak.current = 1;
  }
  
  // Update longest streak if current is longer
  if (this.ranking.streak.current > this.ranking.streak.longest) {
    this.ranking.streak.longest = this.ranking.streak.current;
  }
  
  this.ranking.streak.lastActive = now;
  this.progress.lastActivity = now;
  
  await this.save();
  
  // Award streak badges
  await this.awardStreakBadges();
};

// Method to award badges based on achievements
userSchema.methods.awardStreakBadges = async function() {
  const streak = this.ranking.streak.current;
  const badgesToAdd = [];
  
  // Define streak badges
  const streakBadges = [
    { days: 7, name: 'Weekly Warrior', icon: '🔥', level: 'bronze' },
    { days: 14, name: 'Dedicated Learner', icon: '💪', level: 'silver' },
    { days: 30, name: 'Monthly Master', icon: '🏆', level: 'gold' },
    { days: 90, name: 'Consistency Champion', icon: '👑', level: 'platinum' }
  ];
  
  for (const badge of streakBadges) {
    if (streak >= badge.days) {
      const badgeExists = this.ranking.badges.some(b => 
        b.name === badge.name && b.level === badge.level
      );
      
      if (!badgeExists) {
        badgesToAdd.push({
          name: badge.name,
          icon: badge.icon,
          description: `${badge.days}-day study streak`,
          category: 'streak',
          level: badge.level,
          earnedAt: new Date()
        });
      }
    }
  }
  
  if (badgesToAdd.length > 0) {
    this.ranking.badges.push(...badgesToAdd);
    await this.save();
  }
};

// Method to update study time
userSchema.methods.addStudyTime = async function(minutes) {
  this.progress.totalStudyTime += minutes;
  this.progress.lastActivity = new Date();
  await this.updateStreak();
  await this.save();
};

// Method to update quiz score
userSchema.methods.updateQuizScore = async function(score, subject) {
  // Update average score
  const totalQuizzes = this.progress.quizzesTaken + 1;
  this.progress.averageScore = Math.round(
    (this.progress.averageScore * this.progress.quizzesTaken + score) / totalQuizzes
  );
  
  this.progress.quizzesTaken = totalQuizzes;
  
  // Update subject-specific scores
  if (subject === 'Mathematics') {
    this.ranking.mathematicsScore = Math.round(
      (this.ranking.mathematicsScore * (totalQuizzes - 1) + score) / totalQuizzes
    );
  } else if (['Physics', 'Chemistry', 'Biology'].includes(subject)) {
    this.ranking.scienceScore = Math.round(
      (this.ranking.scienceScore * (totalQuizzes - 1) + score) / totalQuizzes
    );
  }
  
  await this.save();
  await this.updateRanking();
};

// Method to update assignment completion
userSchema.methods.updateAssignmentCompletion = async function(score, maxPoints) {
  this.progress.assignmentsCompleted += 1;
  
  // Update average score if this assignment was graded
  if (score !== undefined && maxPoints !== undefined) {
    const percentage = (score / maxPoints) * 100;
    const totalGradedAssignments = this.progress.assignmentsCompleted;
    this.progress.averageScore = Math.round(
      (this.progress.averageScore * (totalGradedAssignments - 1) + percentage) / totalGradedAssignments
    );
  }
  
  await this.save();
  await this.updateRanking();
};

// Static method to get leaderboard
userSchema.statics.getLeaderboard = function(grade = null, limit = 50) {
  const matchStage = { role: 'student', isActive: true };
  if (grade) {
    matchStage['profile.grade'] = grade;
  }
  
  return this.aggregate([
    { $match: matchStage },
    { $sort: { 'ranking.overallScore': -1, 'ranking.streak.current': -1 } },
    { $limit: limit },
    {
      $project: {
        name: 1,
        email: 1,
        'profile.avatar': 1,
        'profile.grade': 1,
        'profile.school': 1,
        'ranking.overallScore': 1,
        'ranking.rank': 1,
        'ranking.streak.current': 1,
        'ranking.badges': 1,
        'progress.averageScore': 1,
        'progress.totalStudyTime': 1
      }
    }
  ]);
};

// Static method to get user statistics
userSchema.statics.getUserStats = function(userId) {
  return this.aggregate([
    { $match: { _id: mongoose.Types.ObjectId(userId) } },
    {
      $project: {
        overallRank: '$ranking.rank',
        streak: '$ranking.streak.current',
        longestStreak: '$ranking.streak.longest',
        totalStudyTime: '$progress.totalStudyTime',
        lessonsCompleted: '$progress.totalLessonsCompleted',
        quizzesTaken: '$progress.quizzesTaken',
        assignmentsCompleted: '$progress.assignmentsCompleted',
        averageScore: '$progress.averageScore',
        badgesCount: { $size: '$ranking.badges' },
        studyGoalProgress: {
          $min: [
            100,
            {
              $round: [
                {
                  $multiply: [
                    { $divide: ['$progress.totalStudyTime', '$progress.weeklyGoal'] },
                    100
                  ]
                }
              ]
            }
          ]
        },
        performanceLevel: '$performance.level',
        performanceMessage: '$performance.message',
        joinDate: '$createdAt'
      }
    }
  ]);
};

// Static method to find user by email verification token
userSchema.statics.findByEmailVerificationToken = function(token) {
  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  return this.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpire: { $gt: Date.now() }
  });
};

// Static method to find user by reset password token
userSchema.statics.findByResetPasswordToken = function(token) {
  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  return this.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() }
  });
};

// Method to get public profile (for leaderboard and public views)
userSchema.methods.getPublicProfile = function() {
  return {
    _id: this._id,
    name: this.name,
    profile: {
      avatar: this.profile.avatar,
      grade: this.profile.grade,
      school: this.profile.school
    },
    ranking: {
      overallScore: this.ranking.overallScore,
      rank: this.ranking.rank,
      streak: this.ranking.streak.current,
      badges: this.ranking.badges
    },
    progress: {
      averageScore: this.progress.averageScore,
      totalStudyTime: this.progress.totalStudyTime
    },
    performance: {
      level: this.performance.level,
      message: this.performance.message
    }
  };
};

// Method to check if user can view another user's profile
userSchema.methods.canViewProfile = function(targetUserId) {
  // Users can always view their own profile
  if (this._id.equals(targetUserId)) return true;
  
  // Teachers can view their students' profiles
  if (this.role === 'teacher') {
    // This would need additional logic to check teacher-student relationship
    return true;
  }
  
  // Parents can view their children's profiles
  if (this.role === 'parent') {
    return this.children.some(child => child.student.equals(targetUserId));
  }
  
  // Check privacy settings
  const targetUser = this.constructor.findById(targetUserId);
  if (!targetUser) return false;
  
  switch (targetUser.accountSettings.privacyLevel) {
    case 'public':
      return true;
    case 'friends_only':
      // This would need friendship logic
      return false;
    case 'private':
      return false;
    default:
      return false;
  }
};

module.exports = mongoose.model('User', userSchema);