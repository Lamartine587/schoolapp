// src/pages/student/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  ClipboardList, 
  BarChart3, 
  TrendingUp,
  Calendar,
  Bell,
  Award
} from 'lucide-react';
import axios from 'axios';

const StudentDashboard = () => {
  const [stats, setStats] = useState({
    assignments: 0,
    quizzes: 0,
    averageScore: 0,
    streak: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [upcomingAssignments, setUpcomingAssignments] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch assignments
      const assignmentsRes = await axios.get('/api/v1/assignments');
      const assignments = assignmentsRes.data.data || [];
      
      // Fetch progress
      const progressRes = await axios.get('/api/v1/progress');
      const progress = progressRes.data.data || [];
      
      // Calculate stats
      const pendingAssignments = assignments.filter(a => 
        !a.studentSubmission || a.studentSubmission.status === 'pending'
      ).length;

      const completedQuizzes = progress.reduce((acc, p) => 
        acc + (p.quizResults?.length || 0), 0
      );

      const averageScore = progress.length > 0 
        ? progress.reduce((acc, p) => acc + (p.score || 0), 0) / progress.length
        : 0;

      setStats({
        assignments: pendingAssignments,
        quizzes: completedQuizzes,
        averageScore: Math.round(averageScore),
        streak: 7 // This would come from user profile
      });

      setUpcomingAssignments(assignments.slice(0, 3));
      setRecentActivities(progress.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-600 to-success-600 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome back!</h1>
        <p className="opacity-90">Continue your learning journey and track your progress.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={ClipboardList}
          label="Pending Assignments"
          value={stats.assignments}
          color="bg-orange-500"
        />
        <StatCard
          icon={BookOpen}
          label="Quizzes Completed"
          value={stats.quizzes}
          color="bg-blue-500"
        />
        <StatCard
          icon={TrendingUp}
          label="Average Score"
          value={`${stats.averageScore}%`}
          color="bg-green-500"
        />
        <StatCard
          icon={Award}
          label="Current Streak"
          value={`${stats.streak} days`}
          color="bg-purple-500"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming Assignments */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Upcoming Assignments</h2>
            <Link 
              to="/student/assignments" 
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View all
            </Link>
          </div>
          <div className="space-y-4">
            {upcomingAssignments.length > 0 ? (
              upcomingAssignments.map((assignment) => (
                <div key={assignment._id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">{assignment.title}</h3>
                    <p className="text-sm text-gray-500">
                      Due {new Date(assignment.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    assignment.status === 'pending' 
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {assignment.status === 'pending' ? 'Pending' : 'Submitted'}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No upcoming assignments</p>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
            <Link 
              to="/student/progress" 
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View all
            </Link>
          </div>
          <div className="space-y-4">
            {recentActivities.length > 0 ? (
              recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">
                      Completed {activity.topic} in {activity.subject?.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      Score: {activity.score}% • {new Date(activity.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No recent activity</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link 
            to="/student/assignments"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <ClipboardList className="h-8 w-8 text-primary-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Assignments</span>
          </Link>
          <Link 
            to="/student/quizzes"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <BookOpen className="h-8 w-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Quizzes</span>
          </Link>
          <Link 
            to="/student/progress"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <BarChart3 className="h-8 w-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Progress</span>
          </Link>
          <Link 
            to="/student/materials"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <BookOpen className="h-8 w-8 text-purple-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Materials</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;