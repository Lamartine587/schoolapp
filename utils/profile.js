const express = require('express');
const {
  getProfile,
  updateProfile,
  uploadAvatar,
  deleteAvatar,
  uploadDocument,
  getLeaderboard,
  getUserStats
} = require('../controllers/profile');

const router = express.Router();
const { protect } = require('../middleware/auth');
const { uploadSingle, uploadMultiple } = require('../middleware/upload');

router.get('/me', protect, getProfile);
router.put('/update', protect, updateProfile);
router.put('/avatar', protect, uploadSingle('avatar'), uploadAvatar);
router.delete('/avatar', protect, deleteAvatar);
router.post('/upload-document', protect, uploadSingle('document'), uploadDocument);
router.get('/leaderboard', protect, getLeaderboard);
router.get('/stats', protect, getUserStats);

module.exports = router;