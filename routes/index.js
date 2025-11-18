const express = require('express');
const router = express.Router();

// Import all routes
const authRoutes = require('./auth');
const userRoutes = require('./users');
const subjectRoutes = require('./subjects');
const quizRoutes = require('./quizzes');
const progressRoutes = require('./progress');
const profileRoutes = require('./profile');
const teacherRoutes = require('./teacher');
const parentRoutes = require('./parent');
const assignmentRoutes = require('./assignments');
const studyMaterialRoutes = require('./study-materials');

// Use routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/subjects', subjectRoutes);
router.use('/quizzes', quizRoutes);
router.use('/progress', progressRoutes);
router.use('/profile', profileRoutes);
router.use('/teacher', teacherRoutes);
router.use('/parent', parentRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/study-materials', studyMaterialRoutes);

module.exports = router;