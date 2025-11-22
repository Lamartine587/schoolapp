import api from '../utils/api';

// Student Services
export const studentService = {
  getDashboardData: async () => {
    const response = await api.get('/students/dashboard');
    return response.data;
  },
  getGrades: async () => {
    const response = await api.get('/students/grades');
    return response.data;
  },
  getAttendance: async () => {
    const response = await api.get('/students/attendance');
    return response.data;
  },
  getSchedule: async () => {
    const response = await api.get('/students/schedule');
    return response.data;
  }
};

// Teacher Services
export const teacherService = {
  getDashboardData: async () => {
    const response = await api.get('/teachers/dashboard');
    return response.data;
  },
  getStudents: async () => {
    const response = await api.get('/teachers/students');
    return response.data;
  },
  getClasses: async () => {
    const response = await api.get('/teachers/classes');
    return response.data;
  },
  getAssignments: async () => {
    const response = await api.get('/teachers/assignments');
    return response.data;
  }
};

// Parent Services
export const parentService = {
  getDashboardData: async () => {
    const response = await api.get('/parents/dashboard');
    return response.data;
  },
  getChildren: async () => {
    const response = await api.get('/parents/children');
    return response.data;
  },
  getChildrenGrades: async () => {
    const response = await api.get('/parents/children/grades');
    return response.data;
  },
  getChildrenAttendance: async () => {
    const response = await api.get('/parents/children/attendance');
    return response.data;
  }
};