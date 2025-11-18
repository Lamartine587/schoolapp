const path = require('path');
const multer = require('multer');
const ErrorResponse = require('../utils/errorResponse');

// Configure storage
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function(req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `user-${req.user.id}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

// REMOVE ALL FILE TYPE RESTRICTIONS - Accept all file types
const fileFilter = (req, file, cb) => {
  // Accept all file types without restrictions
  cb(null, true);
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 524288000 // 500MB in bytes (500 * 1024 * 1024)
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
            return next(new ErrorResponse('File too large. Maximum size is 500MB', 400));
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
exports.uploadMultiple = (fieldName, maxCount = 10) => {
  return (req, res, next) => {
    upload.array(fieldName, maxCount)(req, res, function(err) {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return next(new ErrorResponse('One or more files are too large. Maximum size per file is 500MB', 400));
          }
        }
        return next(err);
      }
      next();
    });
  };
};