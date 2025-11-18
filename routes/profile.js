const express = require('express');
const {
  getProfile,
  updateProfile,
  uploadAvatar,
  deleteAvatar,
  uploadDocument,
  getLeaderboard,
  getUserStats,
  updateStudyPreferences,
  getUserBadges,
  updatePrivacySettings,
  getUserActivity
} = require('../controllers/profile');

const router = express.Router();
const { protect } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');

// Profile routes
router.get('/me', protect, getProfile);
router.put('/update', protect, updateProfile);

// Avatar routes
router.put('/avatar', protect, uploadSingle('avatar'), uploadAvatar);
router.delete('/avatar', protect, deleteAvatar);

// Document upload
router.post('/upload-document', protect, uploadSingle('document'), uploadDocument);

// Stats and leaderboard
router.get('/leaderboard', protect, getLeaderboard);
router.get('/stats', protect, getUserStats);

// Preferences and settings
router.put('/study-preferences', protect, updateStudyPreferences);
router.put('/privacy', protect, updatePrivacySettings);

// Additional profile features
router.get('/badges', protect, getUserBadges);
router.get('/activity', protect, getUserActivity);

module.exports = router;