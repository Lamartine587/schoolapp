const Notification = require('../models/Notification');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get user notifications
// @route   GET /api/v1/notifications
// @access  Private
exports.getNotifications = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      type, 
      priority, 
      isRead, 
      category 
    } = req.query;

    // Build query
    let query = { user: req.user.id };
    
    if (type) query.type = type;
    if (priority) query.priority = priority;
    if (isRead !== undefined) query.isRead = isRead === 'true';
    if (category) query.category = category;

    const notifications = await Notification.find(query)
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({ 
      user: req.user.id, 
      isRead: false 
    });

    res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      },
      data: notifications
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get notification by ID
// @route   GET /api/v1/notifications/:id
// @access  Private
exports.getNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!notification) {
      return next(new ErrorResponse('Notification not found', 404));
    }

    res.status(200).json({
      success: true,
      data: notification
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark notification as read
// @route   PUT /api/v1/notifications/:id/read
// @access  Private
exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { 
        _id: req.params.id, 
        user: req.user.id 
      },
      { 
        isRead: true, 
        readAt: new Date() 
      },
      { new: true, runValidators: true }
    );

    if (!notification) {
      return next(new ErrorResponse('Notification not found', 404));
    }

    res.status(200).json({
      success: true,
      data: notification,
      message: 'Notification marked as read'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/v1/notifications/read-all
// @access  Private
exports.markAllAsRead = async (req, res, next) => {
  try {
    const result = await Notification.updateMany(
      { 
        user: req.user.id, 
        isRead: false 
      },
      { 
        isRead: true, 
        readAt: new Date() 
      }
    );

    res.status(200).json({
      success: true,
      data: {
        modifiedCount: result.modifiedCount
      },
      message: `Marked ${result.modifiedCount} notifications as read`
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Acknowledge notification (for important notifications)
// @route   PUT /api/v1/notifications/:id/acknowledge
// @access  Private
exports.acknowledgeNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { 
        _id: req.params.id, 
        user: req.user.id 
      },
      { 
        isAcknowledged: true, 
        acknowledgedAt: new Date() 
      },
      { new: true, runValidators: true }
    );

    if (!notification) {
      return next(new ErrorResponse('Notification not found', 404));
    }

    res.status(200).json({
      success: true,
      data: notification,
      message: 'Notification acknowledged'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete notification
// @route   DELETE /api/v1/notifications/:id
// @access  Private
exports.deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!notification) {
      return next(new ErrorResponse('Notification not found', 404));
    }

    res.status(200).json({
      success: true,
      data: {},
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear all read notifications
// @route   DELETE /api/v1/notifications/clear-read
// @access  Private
exports.clearReadNotifications = async (req, res, next) => {
  try {
    const result = await Notification.deleteMany({
      user: req.user.id,
      isRead: true
    });

    res.status(200).json({
      success: true,
      data: {
        deletedCount: result.deletedCount
      },
      message: `Cleared ${result.deletedCount} read notifications`
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get notification statistics
// @route   GET /api/v1/notifications/stats
// @access  Private
exports.getNotificationStats = async (req, res, next) => {
  try {
    const stats = await Notification.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          unread: {
            $sum: { $cond: [{ $eq: ['$isRead', false] }, 1, 0] }
          },
          byType: {
            $push: {
              type: '$type',
              isRead: '$isRead'
            }
          },
          byPriority: {
            $push: {
              priority: '$priority',
              isRead: '$isRead'
            }
          }
        }
      },
      {
        $project: {
          total: 1,
          unread: 1,
          read: { $subtract: ['$total', '$unread'] },
          types: {
            $arrayToObject: {
              $map: {
                input: ['assignment', 'quiz', 'progress', 'system', 'announcement'],
                as: 'type',
                in: {
                  k: '$$type',
                  v: {
                    total: {
                      $size: {
                        $filter: {
                          input: '$byType',
                          as: 'item',
                          cond: { $eq: ['$$item.type', '$$type'] }
                        }
                      }
                    },
                    unread: {
                      $size: {
                        $filter: {
                          input: '$byType',
                          as: 'item',
                          cond: {
                            $and: [
                              { $eq: ['$$item.type', '$$type'] },
                              { $eq: ['$$item.isRead', false] }
                            ]
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          priorities: {
            $arrayToObject: {
              $map: {
                input: ['low', 'medium', 'high', 'urgent'],
                as: 'priority',
                in: {
                  k: '$$priority',
                  v: {
                    $size: {
                      $filter: {
                        input: '$byPriority',
                        as: 'item',
                        cond: { $eq: ['$$item.priority', '$$priority'] }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    ]);

    const defaultStats = {
      total: 0,
      unread: 0,
      read: 0,
      types: {
        assignment: { total: 0, unread: 0 },
        quiz: { total: 0, unread: 0 },
        progress: { total: 0, unread: 0 },
        system: { total: 0, unread: 0 },
        announcement: { total: 0, unread: 0 }
      },
      priorities: {
        low: 0,
        medium: 0,
        high: 0,
        urgent: 0
      }
    };

    res.status(200).json({
      success: true,
      data: stats[0] || defaultStats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update notification preferences
// @route   PUT /api/v1/notifications/preferences
// @access  Private
exports.updateNotificationPreferences = async (req, res, next) => {
  try {
    const {
      emailNotifications,
      pushNotifications,
      assignmentAlerts,
      quizAlerts,
      progressReports,
      gradeAlerts,
      behaviorAlerts,
      announcementAlerts
    } = req.body;

    const updateFields = {
      'notifications.emailNotifications': emailNotifications,
      'notifications.pushNotifications': pushNotifications,
      'notifications.assignmentAlerts': assignmentAlerts,
      'notifications.quizAlerts': quizAlerts,
      'notifications.progressReports': progressReports,
      'notifications.gradeAlerts': gradeAlerts,
      'notifications.behaviorAlerts': behaviorAlerts,
      'notifications.announcementAlerts': announcementAlerts
    };

    // Remove undefined fields
    Object.keys(updateFields).forEach(key => {
      if (updateFields[key] === undefined) {
        delete updateFields[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select('notifications');

    res.status(200).json({
      success: true,
      data: user.notifications,
      message: 'Notification preferences updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create notification (for internal use - teachers/admins)
// @route   POST /api/v1/notifications
// @access  Private (Teacher/Admin)
exports.createNotification = async (req, res, next) => {
  try {
    const {
      userIds,
      title,
      message,
      type,
      priority,
      category,
      relatedEntity,
      actionUrl,
      metadata
    } = req.body;

    // Validate required fields
    if (!title || !message || !type) {
      return next(new ErrorResponse('Title, message, and type are required', 400));
    }

    let notifications;

    // Create for multiple users
    if (userIds && Array.isArray(userIds)) {
      if (req.user.role !== 'admin' && req.user.role !== 'teacher') {
        return next(new ErrorResponse('Not authorized to create bulk notifications', 403));
      }

      notifications = await Notification.createBulkNotifications(userIds, {
        title,
        message,
        type,
        priority: priority || 'medium',
        category: category || 'academic',
        relatedEntity,
        actionUrl,
        metadata
      });
    } else {
      // Create for single user
      const notificationData = {
        user: req.body.userId || req.user.id,
        title,
        message,
        type,
        priority: priority || 'medium',
        category: category || 'academic',
        relatedEntity,
        actionUrl,
        metadata
      };

      // Teachers can only notify their students
      if (req.user.role === 'teacher' && req.body.userId) {
        const student = await User.findOne({
          _id: req.body.userId,
          role: 'student',
          'profile.school': req.user.profile.school
        });

        if (!student) {
          return next(new ErrorResponse('Not authorized to notify this user', 403));
        }
      }

      notifications = await Notification.createNotification(notificationData);
    }

    res.status(201).json({
      success: true,
      data: notifications,
      message: `Notification${userIds ? 's' : ''} created successfully`
    });
  } catch (error) {
    next(error);
  }
};