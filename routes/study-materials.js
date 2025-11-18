const express = require('express');
const {
  getStudyMaterials,
  downloadStudyMaterial,
  searchStudyMaterials
} = require('../controllers/studyMaterial');

const router = express.Router();
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', getStudyMaterials);
router.get('/search', searchStudyMaterials);
router.get('/:id/download', downloadStudyMaterial);

module.exports = router;