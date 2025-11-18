const express = require('express');
const {
  getAssignments,
  getAssignment,
  submitAssignment
} = require('../controllers/assignment');

const router = express.Router();
const { protect } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');

router.use(protect);

router.get('/', getAssignments);
router.get('/:id', getAssignment);
router.post('/:id/submit', uploadSingle('file'), submitAssignment);

module.exports = router;