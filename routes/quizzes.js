const express = require('express');
const {
  getQuizzes,
  getQuiz,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  submitQuiz
} = require('../controllers/quiz');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getQuizzes)
  .post(protect, authorize('teacher', 'admin'), createQuiz);

router.route('/:id')
  .get(getQuiz)
  .put(protect, authorize('teacher', 'admin'), updateQuiz)
  .delete(protect, authorize('teacher', 'admin'), deleteQuiz);

router.post('/:id/submit', protect, submitQuiz);

module.exports = router;