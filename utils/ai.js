const express = require('express');
const {
  aiTutor,
  generateStudyPlan,
  explainConcept
} = require('../controllers/aiController');

const router = express.Router();
const { protect } = require('../middleware/auth');

router.post('/tutor', protect, aiTutor);
router.post('/study-plan', protect, generateStudyPlan);
router.post('/explain', protect, explainConcept);

module.exports = router;