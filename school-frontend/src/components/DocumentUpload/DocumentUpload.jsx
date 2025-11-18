import { useState } from 'react';
import { Upload, FileText, BookOpen, Award, FileCheck, X } from 'lucide-react';
import { teacherService } from '../../services/api';

const DocumentUpload = ({ onUploadSuccess }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    documentType: 'assignment',
    subject: '',
    formLevel: 'Form 1',
    maxPoints: 100,
    dueDate: '',
    timeLimit: 60,
    passingScore: 50,
    topic: '',
    tags: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');

  const documentTypes = [
    { value: 'assignment', label: 'Assignment', icon: FileCheck, color: 'blue' },
    { value: 'quiz', label: 'Quiz', icon: Award, color: 'green' },
    { value: 'study_material', label: 'Study Material', icon: BookOpen, color: 'purple' },
    { value: 'past_paper', label: 'Past Paper', icon: FileText, color: 'orange' },
    { value: 'notes', label: 'Notes', icon: FileText, color: 'gray' }
  ];

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science',
    'English', 'Kiswahili', 'History', 'Geography', 'Business Studies'
  ];

  const formLevels = ['Form 1', 'Form 2', 'Form 3', 'Form 4'];

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (500MB max)
      if (file.size > 500 * 1024 * 1024) {
        setError('File size must be less than 500MB');
        return;
      }
      setSelectedFile(file);
      setError('');
      
      // Auto-fill title from filename if not set
      if (!formData.title) {
        const fileName = file.name.replace(/\.[^/.]+$/, ""); // Remove extension
        setFormData(prev => ({ ...prev, title: fileName }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedFile) {
      setError('Please select a file to upload');
      return;
    }

    if (!formData.title || !formData.subject) {
      setError('Please fill in all required fields');
      return;
    }

    setUploading(true);

    try {
      const uploadData = new FormData();
      
      // Append file
      uploadData.append('file', selectedFile);
      
      // Append all form data
      Object.keys(formData).forEach(key => {
        if (formData[key] !== '') {
          uploadData.append(key, formData[key]);
        }
      });

      let response;
      
      // Handle different document types
      switch (formData.documentType) {
        case 'assignment':
          response = await teacherService.createAssignment(uploadData);
          break;

        case 'quiz':
          response = await teacherService.createQuiz(uploadData);
          break;

        default:
          response = await teacherService.uploadStudyMaterial(uploadData);
      }

      onUploadSuccess?.(response.data || response);
      setIsOpen(false);
      resetForm();
      
    } catch (err) {
      console.error('Upload failed:', err);
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      documentType: 'assignment',
      subject: '',
      formLevel: 'Form 1',
      maxPoints: 100,
      dueDate: '',
      timeLimit: 60,
      passingScore: 50,
      topic: '',
      tags: ''
    });
    setSelectedFile(null);
    setError('');
  };

  return (
    <>
      {/* Upload Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="btn btn-primary flex items-center space-x-2"
      >
        <Upload className="h-4 w-4" />
        <span>Upload Document</span>
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Upload Document</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              {/* Document Type Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Document Type *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {documentTypes.map((docType) => {
                    const Icon = docType.icon;
                    const isSelected = formData.documentType === docType.value;
                    const colorClass = isSelected 
                      ? `border-${docType.color}-500 bg-${docType.color}-50 text-${docType.color}-700`
                      : 'border-gray-200 hover:border-gray-300 text-gray-700';
                    
                    return (
                      <button
                        key={docType.value}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, documentType: docType.value }))}
                        className={`p-3 border-2 rounded-lg text-center transition-colors ${colorClass}`}
                      >
                        <Icon className={`h-6 w-6 mx-auto mb-2`} />
                        <span className="text-sm font-medium">
                          {docType.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* File Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select File *
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  {selectedFile ? (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <FileText className="h-8 w-8 text-blue-500" />
                        <div className="text-left">
                          <p className="font-medium text-gray-900">{selectedFile.name}</p>
                          <p className="text-sm text-gray-500">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedFile(null)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <Upload className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600 mb-2">
                        Drag and drop your file here, or click to browse
                      </p>
                      <input
                        type="file"
                        onChange={handleFileSelect}
                        className="hidden"
                        id="file-upload"
                        // REMOVED accept attribute to allow all file types
                      />
                      <label
                        htmlFor="file-upload"
                        className="btn btn-secondary cursor-pointer"
                      >
                        Browse Files
                      </label>
                      <p className="text-xs text-gray-500 mt-2">
                        All file types supported (Max 500MB)
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                    Title *
                  </label>
                  <input
                    type="text"
                    id="title"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="mt-1 input"
                    placeholder="Enter document title"
                  />
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-gray-700">
                    Subject *
                  </label>
                  <select
                    id="subject"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                    className="mt-1 input"
                  >
                    <option value="">Select Subject</option>
                    {subjects.map(subject => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="formLevel" className="block text-sm font-medium text-gray-700">
                    Form Level *
                  </label>
                  <select
                    id="formLevel"
                    required
                    value={formData.formLevel}
                    onChange={(e) => setFormData(prev => ({ ...prev, formLevel: e.target.value }))}
                    className="mt-1 input"
                  >
                    {formLevels.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="topic" className="block text-sm font-medium text-gray-700">
                    Topic
                  </label>
                  <input
                    type="text"
                    id="topic"
                    value={formData.topic}
                    onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
                    className="mt-1 input"
                    placeholder="Enter topic"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  id="description"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="mt-1 input"
                  placeholder="Enter document description"
                />
              </div>

              {/* Type-specific Fields */}
              {formData.documentType === 'assignment' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700">
                      Due Date *
                    </label>
                    <input
                      type="datetime-local"
                      id="dueDate"
                      required
                      value={formData.dueDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                      className="mt-1 input"
                    />
                  </div>
                  <div>
                    <label htmlFor="maxPoints" className="block text-sm font-medium text-gray-700">
                      Maximum Points
                    </label>
                    <input
                      type="number"
                      id="maxPoints"
                      min="0"
                      value={formData.maxPoints}
                      onChange={(e) => setFormData(prev => ({ ...prev, maxPoints: parseInt(e.target.value) }))}
                      className="mt-1 input"
                    />
                  </div>
                </div>
              )}

              {formData.documentType === 'quiz' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="timeLimit" className="block text-sm font-medium text-gray-700">
                      Time Limit (minutes)
                    </label>
                    <input
                      type="number"
                      id="timeLimit"
                      min="1"
                      value={formData.timeLimit}
                      onChange={(e) => setFormData(prev => ({ ...prev, timeLimit: parseInt(e.target.value) }))}
                      className="mt-1 input"
                    />
                  </div>
                  <div>
                    <label htmlFor="passingScore" className="block text-sm font-medium text-gray-700">
                      Passing Score (%)
                    </label>
                    <input
                      type="number"
                      id="passingScore"
                      min="0"
                      max="100"
                      value={formData.passingScore}
                      onChange={(e) => setFormData(prev => ({ ...prev, passingScore: parseInt(e.target.value) }))}
                      className="mt-1 input"
                    />
                  </div>
                </div>
              )}

              {/* Tags */}
              <div>
                <label htmlFor="tags" className="block text-sm font-medium text-gray-700">
                  Tags
                </label>
                <input
                  type="text"
                  id="tags"
                  value={formData.tags}
                  onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                  className="mt-1 input"
                  placeholder="Enter tags separated by commas"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Separate multiple tags with commas (e.g., algebra, geometry, test)
                </p>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="btn btn-secondary"
                  disabled={uploading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !selectedFile}
                  className="btn btn-primary flex items-center space-x-2"
                >
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      <span>Upload Document</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default DocumentUpload;