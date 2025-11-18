import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error);
  }
);

// Auth services
export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  updateProfile: (profileData) => api.put('/auth/updatedetails', profileData),
  updatePassword: (passwordData) => api.put('/auth/updatepassword', passwordData),
  logout: () => api.get('/auth/logout'),
};

// Profile services
export const profileService = {
  getProfile: () => api.get('/profile/me'),
  updateProfile: (profileData) => api.put('/profile/update', profileData),
  getUserStats: () => api.get('/profile/stats'),
  getLeaderboard: (params) => api.get('/profile/leaderboard', { params }),
};

// Assignment services
export const assignmentService = {
  getAssignments: (params) => api.get('/assignments', { params }),
  getAssignment: (id) => api.get(`/assignments/${id}`),
  submitAssignment: (id, submissionData) => {
    const formData = new FormData();
    if (submissionData.file) {
      formData.append('file', submissionData.file);
    }
    if (submissionData.textSubmission) {
      formData.append('textSubmission', submissionData.textSubmission);
    }
    return api.post(`/assignments/${id}/submit`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
};

// Progress services
export const progressService = {
  getProgress: () => api.get('/progress'),
  getStudentProgress: (studentId) => api.get(`/progress/student/${studentId}`),
};

// Teacher services
export const teacherService = {
  getDashboard: () => api.get('/teacher/dashboard'),
  getStudents: (params) => api.get('/teacher/students', { params }),
  createAssignment: (assignmentData) => {
    // Handle both FormData and regular objects
    const config = assignmentData instanceof FormData 
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : {};
    return api.post('/teacher/assignments', assignmentData, config);
  },
  uploadStudyMaterial: (materialData) => {
    // Handle both FormData and regular objects
    const config = materialData instanceof FormData 
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : {};
    return api.post('/teacher/study-materials', materialData, config);
  },
  createQuiz: (quizData) => api.post('/quizzes', quizData),
};

// Parent services
export const parentService = {
  getDashboard: () => api.get('/parent/dashboard'),
  getChildProgress: (childId) => api.get(`/parent/children/${childId}/progress`),
  getChildConcerns: (childId) => api.get(`/parent/children/${childId}/concerns`),
};

export default api;