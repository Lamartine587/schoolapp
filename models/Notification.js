const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  message: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  type: {
    type: String,
    required: true,
    enum: [
      'assignment', 
      'quiz', 
      'progress', 
      'system', 
      'behavior', 
      'attendance', 
      'grade', 
      'announcement',
      'message',
      'parent_alert'
    ],
    index: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  category: {
    type: String,
    enum: ['academic', 'behavioral', 'administrative', 'parental', 'system'],
    default: 'academic'
  },
  relatedEntity: {
    entityType: {
      type: String,
      enum: ['assignment', 'quiz', 'subject', 'user', 'message', 'announcement']
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId
    }
  },
  actionUrl: String,
  metadata: mongoose.Schema.Types.Mixed,
  
  // Read status
  isRead: {
    type: Boolean,
    default: false,
    index: true
  },
  readAt: Date,
  
  // Delivery status
  isDelivered: {
    type: Boolean,
    default: false
  },
  deliveredAt: Date,
  
  // Email notification
  emailSent: {
    type: Boolean,
    default: false
  },
  emailSentAt: Date,
  
  // Push notification
  pushSent: {
    type: Boolean,
    default: false
  },
  pushSentAt: Date,
  
  // Expiration
  expiresAt: Date,
  
  // Acknowledgment (for important notifications)
  isAcknowledged: {
    type: Boolean,
    default: false
  },
  acknowledgedAt: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for efficient queries
notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ createdAt: 1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Virtual for notification age
notificationSchema.virtual('ageInDays').get(function() {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24));
});

// Static method to create notification
notificationSchema.statics.createNotification = async function(notificationData) {
  try {
    const notification = await this.create(notificationData);
    
    // In a real application, you would trigger email/push notifications here
    await this.sendExternalNotifications(notification);
    
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

// Static method for bulk notifications
notificationSchema.statics.createBulkNotifications = async function(users, notificationData) {
  try {
    const notifications = users.map(userId => ({
      ...notificationData,
      user: userId
    }));
    
    const createdNotifications = await this.insertMany(notifications);
    
    // Trigger external notifications
    await Promise.all(
      createdNotifications.map(notification => 
        this.sendExternalNotifications(notification)
      )
    );
    
    return createdNotifications;
  } catch (error) {
    console.error('Error creating bulk notifications:', error);
    throw error;
  }
};

// Method to send external notifications (email, push)
notificationSchema.statics.sendExternalNotifications = async function(notification) {
  try {
    const User = mongoose.model('User');
    const user = await User.findById(notification.user).select('email notifications');
    
    if (!user) return;
    
    // Send email if enabled
    if (user.notifications?.emailNotifications && !notification.emailSent) {
      await this.sendEmailNotification(user.email, notification);
      notification.emailSent = true;
      notification.emailSentAt = new Date();
    }
    
    // Send push notification if enabled
    if (user.notifications?.pushNotifications && !notification.pushSent) {
      await this.sendPushNotification(user, notification);
      notification.pushSent = true;
      notification.pushSentAt = new Date();
    }
    
    notification.isDelivered = true;
    notification.deliveredAt = new Date();
    await notification.save();
  } catch (error) {
    console.error('Error sending external notifications:', error);
  }
};

// Static method for email notification
notificationSchema.statics.sendEmailNotification = async function(email, notification) {
  // This would integrate with your email service
  console.log(`Email sent to ${email}: ${notification.title} - ${notification.message}`);
  // Implement actual email sending logic here
};

// Static method for push notification
notificationSchema.statics.sendPushNotification = async function(user, notification) {
  // This would integrate with push notification service
  console.log(`Push notification sent to user ${user._id}: ${notification.title}`);
  // Implement actual push notification logic here
};

module.exports = mongoose.model('Notification', notificationSchema);