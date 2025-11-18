const express = require('express');
const {
  getParentDashboard,
  linkStudent,
  verifyLink,
  getChildProgress,
  getChildConcerns,
  contactTeacher
} = require('../controllers/parent');

const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('parent'));

router.get('/dashboard', getParentDashboard);
router.post('/link-student', linkStudent);
router.post('/verify-link', verifyLink);
router.get('/children/:childId/progress', getChildProgress);
router.get('/children/:childId/concerns', getChildConcerns);
router.post('/contact-teacher', contactTeacher);

module.exports = router;