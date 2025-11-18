const express = require('express');
const {
  getQuizzes,
  getQuiz,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  submitQuiz,
  getQuizAnalytics,
  getQuizzesBySubject,
  getQuizzesByGrade,
  searchQuizzes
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
router.get('/:id/analytics', protect, authorize('teacher', 'admin'), getQuizAnalytics);
router.get('/subject/:subjectId', getQuizzesBySubject);
router.get('/grade/:grade', getQuizzesByGrade);
router.get('/search', searchQuizzes);

module.exports = router;