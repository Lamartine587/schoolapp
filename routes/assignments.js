const express = require('express');
const {
  getAssignments,
  getAssignment,
  submitAssignment,
  getTeacherAssignments // Add this
} = require('../controllers/assignment');

const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');

router.use(protect);

// Student routes
router.get('/', getAssignments);
router.get('/:id', getAssignment);
router.post('/:id/submit', uploadSingle('file'), submitAssignment);

// Teacher routes
router.get('/teacher/assignments', authorize('teacher', 'admin'), getTeacherAssignments);

module.exports = router;