const StudyMaterial = require('../models/StudyMaterial');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get study materials
// @route   GET /api/v1/study-materials
// @access  Private
exports.getStudyMaterials = async (req, res, next) => {
  try {
    const { subject, formLevel, materialType, page = 1, limit = 12 } = req.query;

    let query = { isPublic: true };

    if (subject) query.subject = subject;
    if (formLevel) query.formLevel = formLevel;
    if (materialType) query.materialType = materialType;

    // If user is student, show materials for their grade
    if (req.user.role === 'student') {
      query.formLevel = req.user.profile.grade;
    }

    const studyMaterials = await StudyMaterial.find(query)
      .populate('subject', 'name')
      .populate('teacher', 'name profile.avatar')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await StudyMaterial.countDocuments(query);

    res.status(200).json({
      success: true,
      count: studyMaterials.length,
      total,
      data: studyMaterials
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download study material
// @route   GET /api/v1/study-materials/:id/download
// @access  Private
exports.downloadStudyMaterial = async (req, res, next) => {
  try {
    const studyMaterial = await StudyMaterial.findById(req.params.id);

    if (!studyMaterial) {
      return next(new ErrorResponse('Study material not found', 404));
    }

    // Increment download count
    studyMaterial.downloadCount += 1;
    await studyMaterial.save();

    // In a real application, you would serve the file from storage
    // For now, we'll return the file URL
    res.status(200).json({
      success: true,
      data: {
        downloadUrl: studyMaterial.fileUrl,
        fileName: studyMaterial.fileName
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search study materials
// @route   GET /api/v1/study-materials/search
// @access  Private
exports.searchStudyMaterials = async (req, res, next) => {
  try {
    const { q, subject, grade, type } = req.query;

    let query = { isPublic: true };

    if (q) {
      query.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { topic: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } }
      ];
    }

    if (subject) query.subject = subject;
    if (grade) query.formLevel = grade;
    if (type) query.materialType = type;

    const studyMaterials = await StudyMaterial.find(query)
      .populate('subject', 'name')
      .populate('teacher', 'name profile.avatar')
      .sort('-downloadCount -createdAt')
      .limit(20);

    res.status(200).json({
      success: true,
      count: studyMaterials.length,
      data: studyMaterials
    });
  } catch (error) {
    next(error);
  }
};