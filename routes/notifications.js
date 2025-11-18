const express = require('express');
const {
  getNotifications,
  getNotification,
  markAsRead,
  markAllAsRead,
  acknowledgeNotification,
  deleteNotification,
  clearReadNotifications,
  getNotificationStats,
  updateNotificationPreferences,
  createNotification
} = require('../controllers/notification');

const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// User notification routes
router.get('/', getNotifications);
router.get('/stats', getNotificationStats);
router.get('/:id', getNotification);
router.put('/preferences', updateNotificationPreferences);
router.put('/:id/read', markAsRead);
router.put('/read-all', markAllAsRead);
router.put('/:id/acknowledge', acknowledgeNotification);
router.delete('/:id', deleteNotification);
router.delete('/clear-read', clearReadNotifications);

// Admin/Teacher routes for creating notifications
router.post('/', authorize('teacher', 'admin'), createNotification);

module.exports = router;