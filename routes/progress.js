const express = require('express');
const {
  getProgress,
  createProgress,
  updateProgress,
  getStudentProgress
} = require('../controllers/progress');

const router = express.Router();

const { protect } = require('../middleware/auth');

router.route('/')
  .get(protect, getProgress)
  .post(protect, createProgress);

router.route('/:id')
  .put(protect, updateProgress);

router.get('/student/:studentId', protect, getStudentProgress);

module.exports = router;