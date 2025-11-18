const express = require('express');
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getUserProgress,
  getUserStats,
  updateUserStatus,
  getUserChildren,
  getTeacherStudents,
  searchUsers,
  bulkCreateUsers
} = require('../controllers/users');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router
  .route('/')
  .get(protect, authorize('admin', 'teacher'), getUsers)
  .post(protect, authorize('admin'), createUser);

router
  .route('/:id')
  .get(protect, getUser)
  .put(protect, authorize('admin', 'teacher'), updateUser)
  .delete(protect, authorize('admin'), deleteUser);

router.get('/:id/progress', protect, getUserProgress);
router.get('/:id/stats', protect, getUserStats);
router.get('/:id/children', protect, authorize('parent', 'admin'), getUserChildren);
router.get('/:id/students', protect, authorize('teacher', 'admin'), getTeacherStudents);

router.put('/:id/status', protect, authorize('admin'), updateUserStatus);
router.get('/search', protect, authorize('admin', 'teacher'), searchUsers);
router.post('/bulk', protect, authorize('admin'), bulkCreateUsers);

module.exports = router;