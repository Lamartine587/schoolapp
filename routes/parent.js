const express = require('express');
const {
  getParentDashboard,
  linkStudent,
  verifyLink,
  getChildProgress,
  getChildConcerns,
  contactTeacher,
  getUpcomingAssignments,
  getRecentProgress,
  getConcerns
} = require('../controllers/parent');

const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('parent'));

router.get('/dashboard', getParentDashboard);
router.get('/upcoming-assignments', getUpcomingAssignments);
router.get('/recent-progress', getRecentProgress);
router.get('/concerns', getConcerns);
router.post('/link-student', linkStudent);
router.post('/verify-link', verifyLink);
router.get('/children/:childId/progress', getChildProgress);
router.get('/children/:childId/concerns', getChildConcerns);
router.post('/contact-teacher', contactTeacher);

module.exports = router;