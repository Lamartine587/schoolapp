const cloudinary = require('./cloudinary');

// Utility to delete multiple files from Cloudinary
exports.deleteFiles = async (publicIds) => {
  try {
    const result = await cloudinary.api.delete_resources(publicIds);
    return result;
  } catch (error) {
    console.error('Error deleting files from Cloudinary:', error);
    throw error;
  }
};

// Utility to get file information
exports.getFileInfo = async (publicId) => {
  try {
    const result = await cloudinary.api.resource(publicId);
    return result;
  } catch (error) {
    console.error('Error getting file info:', error);
    throw error;
  }
};

// Utility to create image URL with transformations
exports.generateImageUrl = (publicId, transformations = []) => {
  return cloudinary.url(publicId, {
    transformation: [
      { quality: 'auto', fetch_format: 'auto' },
      ...transformations
    ]
  });
};