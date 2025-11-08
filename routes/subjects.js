const express = require('express');
const {
  getSubjects,
  getSubject,
  createSubject,
  updateSubject,
  deleteSubject,
  getSubjectsByGrade
} = require('../controllers/subjects');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getSubjects)
  .post(protect, authorize('teacher', 'admin'), createSubject);

router.route('/:id')
  .get(getSubject)
  .put(protect, authorize('teacher', 'admin'), updateSubject)
  .delete(protect, authorize('teacher', 'admin'), deleteSubject);

router.get('/grade/:grade', getSubjectsByGrade);

module.exports = router;