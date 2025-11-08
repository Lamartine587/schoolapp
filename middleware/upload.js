const path = require('path');
const multer = require('multer');
const ErrorResponse = require('../utils/errorResponse');

// Configure multer for temporary storage
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function(req, file, cb) {
    // Create unique filename with user ID and timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `user-${req.user.id}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  // Check if file is an image
  if (file.mimetype.startsWith('image')) {
    cb(null, true);
  } else {
    cb(new ErrorResponse('Please upload only image files', 400), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_UPLOAD) || 5000000 // 5MB default
  },
  fileFilter: fileFilter
});

// Middleware to handle single file upload
exports.uploadSingle = (fieldName) => {
  return (req, res, next) => {
    upload.single(fieldName)(req, res, function(err) {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return next(new ErrorResponse('File too large. Maximum size is 5MB', 400));
          }
          if (err.code === 'LIMIT_UNEXPECTED_FILE') {
            return next(new ErrorResponse(`Unexpected field: ${err.field}`, 400));
          }
        }
        return next(err);
      }
      next();
    });
  };
};

// Middleware to handle multiple file uploads
exports.uploadMultiple = (fieldName, maxCount = 5) => {
  return (req, res, next) => {
    upload.array(fieldName, maxCount)(req, res, function(err) {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return next(new ErrorResponse('One or more files are too large', 400));
          }
        }
        return next(err);
      }
      next();
    });
  };
};