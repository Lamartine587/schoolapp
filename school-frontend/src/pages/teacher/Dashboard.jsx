// src/pages/teacher/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  ClipboardList, 
  BarChart3, 
  BookOpen,
  TrendingUp,
  MessageSquare,
  Calendar,
  Download
} from 'lucide-react';
import axios from 'axios';

const TeacherDashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    pendingSubmissions: 0,
    averageClassScore: 0,
    totalAssignments: 0
  });
  const [recentSubmissions, setRecentSubmissions] = useState([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch teacher's students
      const studentsRes = await axios.get('/api/v1/teacher/students');
      const students = studentsRes.data.data || [];
      
      // Fetch assignments
      const assignmentsRes = await axios.get('/api/v1/assignments?teacher=true');
      const assignments = assignmentsRes.data.data || [];
      
      // Calculate stats
      const pendingSubmissions = assignments.reduce((acc, assignment) => 
        acc + (assignment.submissions?.filter(sub => sub.status === 'submitted').length || 0), 0
      );

      setStats({
        totalStudents: students.length,
        pendingSubmissions,
        averageClassScore: 75, // This would come from analytics
        totalAssignments: assignments.length
      });

      // Get recent submissions (last 5)
      const allSubmissions = assignments.flatMap(assignment => 
        assignment.submissions?.map(sub => ({
          ...sub,
          assignmentTitle: assignment.title,
          studentName: sub.student?.name || 'Unknown Student'
        })) || []
      ).slice(0, 5);
      
      setRecentSubmissions(allSubmissions);

      // Get upcoming deadlines (next 7 days)
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      const upcoming = assignments
        .filter(assignment => new Date(assignment.dueDate) <= nextWeek)
        .slice(0, 5);
      
      setUpcomingDeadlines(upcoming);
    } catch (error) {
      console.error('Error fetching teacher dashboard data:', error);
    }
  };

  const StatCard = ({ icon: Icon, label, value, color, link }) => (
    <Link to={link} className="block">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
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
    </Link>
  );

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-600 to-blue-600 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Teacher Dashboard</h1>
        <p className="opacity-90">Manage your classes, track student progress, and create engaging content.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Users}
          label="Total Students"
          value={stats.totalStudents}
          color="bg-blue-500"
          link="/teacher/students"
        />
        <StatCard
          icon={ClipboardList}
          label="Pending Submissions"
          value={stats.pendingSubmissions}
          color="bg-orange-500"
          link="/teacher/assignments"
        />
        <StatCard
          icon={TrendingUp}
          label="Average Class Score"
          value={`${stats.averageClassScore}%`}
          color="bg-green-500"
          link="/teacher/analytics"
        />
        <StatCard
          icon={BookOpen}
          label="Total Assignments"
          value={stats.totalAssignments}
          color="bg-purple-500"
          link="/teacher/assignments"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Submissions */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Submissions</h2>
            <Link 
              to="/teacher/assignments" 
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View all
            </Link>
          </div>
          <div className="space-y-4">
            {recentSubmissions.length > 0 ? (
              recentSubmissions.map((submission, index) => (
                <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">{submission.studentName}</h3>
                    <p className="text-sm text-gray-500">{submission.assignmentTitle}</p>
                    <p className="text-xs text-gray-400">
                      Submitted {new Date(submission.submittedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    submission.status === 'submitted' 
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {submission.status === 'submitted' ? 'To Grade' : 'Graded'}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No recent submissions</p>
            )}
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Upcoming Deadlines</h2>
            <Link 
              to="/teacher/assignments" 
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View all
            </Link>
          </div>
          <div className="space-y-4">
            {upcomingDeadlines.length > 0 ? (
              upcomingDeadlines.map((assignment) => (
                <div key={assignment._id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">{assignment.title}</h3>
                    <p className="text-sm text-gray-500">
                      Due {new Date(assignment.dueDate).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-400">
                      {assignment.submissions?.length || 0} submissions
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">
                      {Math.round((assignment.submissions?.length || 0) / stats.totalStudents * 100)}%
                    </div>
                    <div className="text-xs text-gray-500">Completion</div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No upcoming deadlines</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link 
            to="/teacher/assignments/create"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <ClipboardList className="h-8 w-8 text-primary-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Create Assignment</span>
          </Link>
          <Link 
            to="/teacher/quizzes/create"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <BookOpen className="h-8 w-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Create Quiz</span>
          </Link>
          <Link 
            to="/teacher/analytics"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <BarChart3 className="h-8 w-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">View Analytics</span>
          </Link>
          <Link 
            to="/teacher/students"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Users className="h-8 w-8 text-purple-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Manage Students</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;