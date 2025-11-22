const express = require('express');
const {
  getTeacherDashboard,
  getTeacherStudents,
  getStudentProgressDetails,
  createAssignment,
  gradeAssignment,
  uploadStudyMaterial,
  getClassAnalytics,
  getTeacherAssignments // Add this
} = require('../controllers/teacher');

const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');

router.use(protect, authorize('teacher', 'admin'));

router.get('/dashboard', getTeacherDashboard);
router.get('/students', getTeacherStudents);
router.get('/students/:studentId/progress', getStudentProgressDetails);
router.get('/assignments', getTeacherAssignments); // Add this route
router.post('/assignments', createAssignment);
router.put('/assignments/:assignmentId/submissions/:submissionId/grade', gradeAssignment);
router.post('/study-materials', uploadSingle('file'), uploadStudyMaterial);
router.get('/analytics/class', getClassAnalytics);

module.exports = router;