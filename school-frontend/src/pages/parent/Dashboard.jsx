// src/pages/parent/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  BarChart3, 
  TrendingUp,
  Calendar,
  MessageSquare,
  AlertTriangle,
  BookOpen
} from 'lucide-react';
import axios from 'axios';

const ParentDashboard = () => {
  const [children, setChildren] = useState([]);
  const [stats, setStats] = useState({
    totalChildren: 0,
    averagePerformance: 0,
    assignmentsDue: 0,
    attendanceRate: 0
  });
  const [recentProgress, setRecentProgress] = useState([]);
  const [concerns, setConcerns] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch parent's children
      const childrenRes = await axios.get('/api/v1/parent/dashboard');
      const childrenData = childrenRes.data.data.children || [];
      setChildren(childrenData);

      // Calculate stats
      const totalChildren = childrenData.length;
      const averagePerformance = childrenData.length > 0 
        ? childrenData.reduce((acc, child) => acc + (child.progress?.averageScore || 0), 0) / childrenData.length
        : 0;

      // Fetch upcoming assignments for all children
      const upcomingRes = await axios.get('/api/v1/parent/upcoming-assignments');
      const assignmentsDue = upcomingRes.data.data?.length || 0;

      setStats({
        totalChildren,
        averagePerformance: Math.round(averagePerformance),
        assignmentsDue,
        attendanceRate: 95 // This would come from attendance data
      });

      // Get recent progress
      const progressRes = await axios.get('/api/v1/parent/recent-progress');
      setRecentProgress(progressRes.data.data?.slice(0, 5) || []);

      // Get concerns
      const concernsRes = await axios.get('/api/v1/parent/concerns');
      setConcerns(concernsRes.data.data?.slice(0, 3) || []);
    } catch (error) {
      console.error('Error fetching parent dashboard data:', error);
    }
  };

  const StatCard = ({ icon: Icon, label, value, color, trend }) => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {trend && (
            <p className={`text-xs mt-1 ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend > 0 ? '↗' : '↘'} {Math.abs(trend)}% from last month
            </p>
          )}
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
      <div className="bg-gradient-to-r from-success-600 to-green-600 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Parent Dashboard</h1>
        <p className="opacity-90">Stay informed about your children's academic journey and progress.</p>
      </div>

      {/* Children Overview */}
      {children.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Children</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {children.map((child) => (
              <Link 
                key={child._id}
                to={`/parent/children/${child._id}/progress`}
                className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{child.name}</h3>
                  <p className="text-sm text-gray-500">{child.profile?.grade} • {child.relationship}</p>
                  <p className="text-xs text-gray-400">
                    Average: {child.progress?.averageScore || 0}%
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Users}
          label="Children"
          value={stats.totalChildren}
          color="bg-blue-500"
        />
        <StatCard
          icon={TrendingUp}
          label="Average Performance"
          value={`${stats.averagePerformance}%`}
          color="bg-green-500"
          trend={2.5}
        />
        <StatCard
          icon={BookOpen}
          label="Assignments Due"
          value={stats.assignmentsDue}
          color="bg-orange-500"
        />
        <StatCard
          icon={Calendar}
          label="Attendance Rate"
          value={`${stats.attendanceRate}%`}
          color="bg-purple-500"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Progress */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Progress</h2>
            <Link 
              to="/parent/progress" 
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View all
            </Link>
          </div>
          <div className="space-y-4">
            {recentProgress.length > 0 ? (
              recentProgress.map((progress, index) => (
                <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <h3 className="font-medium text-gray-900">{progress.student?.name}</h3>
                    <p className="text-sm text-gray-500">
                      {progress.subject?.name} - {progress.topic}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(progress.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-medium ${
                      progress.score >= 80 ? 'text-green-600' : 
                      progress.score >= 60 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {progress.score}%
                    </div>
                    <div className="text-xs text-gray-500">Score</div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No recent progress updates</p>
            )}
          </div>
        </div>

        {/* Concerns & Alerts */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Concerns & Alerts</h2>
            <Link 
              to="/parent/concerns" 
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View all
            </Link>
          </div>
          <div className="space-y-4">
            {concerns.length > 0 ? (
              concerns.map((concern, index) => (
                <div key={index} className={`p-3 border rounded-lg ${
                  concern.level === 'high' 
                    ? 'border-red-200 bg-red-50' 
                    : concern.level === 'medium'
                    ? 'border-yellow-200 bg-yellow-50'
                    : 'border-blue-200 bg-blue-50'
                }`}>
                  <div className="flex items-start space-x-3">
                    <AlertTriangle className={`h-5 w-5 mt-0.5 ${
                      concern.level === 'high' 
                        ? 'text-red-600' 
                        : concern.level === 'medium'
                        ? 'text-yellow-600'
                        : 'text-blue-600'
                    }`} />
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{concern.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{concern.description}</p>
                      <p className="text-xs text-gray-500 mt-2">{concern.suggestion}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
                <p className="text-gray-500">No concerns at this time</p>
                <p className="text-sm text-gray-400">All children are performing well</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link 
            to="/parent/progress"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <BarChart3 className="h-8 w-8 text-primary-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Progress Reports</span>
          </Link>
          <Link 
            to="/parent/attendance"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Calendar className="h-8 w-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Attendance</span>
          </Link>
          <Link 
            to="/parent/contact"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <MessageSquare className="h-8 w-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Contact Teachers</span>
          </Link>
          <Link 
            to="/parent/settings"
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Users className="h-8 w-8 text-purple-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Manage Children</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;