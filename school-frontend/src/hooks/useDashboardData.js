import { useState, useEffect } from 'react';
import { studentService, teacherService, parentService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';

export const useDashboardData = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        let response;
        switch (user?.role) {
          case 'student':
            response = await studentService.getDashboardData();
            break;
          case 'teacher':
            response = await teacherService.getDashboardData();
            break;
          case 'parent':
            response = await parentService.getDashboardData();
            break;
          default:
            throw new Error('Unknown user role');
        }

        setData(response);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  return { data, loading, error };
};