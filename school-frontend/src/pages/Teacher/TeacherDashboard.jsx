import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import DocumentUpload from '../../components/DocumentUpload/DocumentUpload';
import { teacherService } from '../../services/api';
import { Users, BookOpen, FileText, TrendingUp } from 'lucide-react';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);
  const documentUploadRef = useRef(); // Add this ref

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const response = await teacherService.getDashboard();
      setStats(response.data?.stats);
      setRecentActivities(response.data?.recentActivities || []);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    }
  };

  const handleUploadSuccess = () => {
    loadDashboardData();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
          <p className="text-gray-600">Manage your classes and track student progress</p>
        </div>
        <DocumentUpload onUploadSuccess={handleUploadSuccess} />
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard
            title="Total Students"
            value={stats.totalStudents || 0}
            icon={Users}
            color="blue"
          />
          <StatCard
            title="Assignments"
            value={stats.totalAssignments || 0}
            icon={BookOpen}
            color="green"
          />
          <StatCard
            title="Pending Submissions"
            value={stats.pendingSubmissions || 0}
            icon={FileText}
            color="orange"
          />
          <StatCard
            title="Class Average"
            value={`${stats.averageClassScore || 0}%`}
            icon={TrendingUp}
            color="purple"
          />
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <ActionCard
          title="Create Assignment"
          description="Create new assignments for students"
          icon={BookOpen}
          href="/teacher/assignments"
          color="blue"
        />
        <ActionCard
          title="Manage Students"
          description="View and manage student progress"
          icon={Users}
          href="/teacher/students"
          color="green"
        />
        <ActionCard
          title="Upload Materials"
          description="Share study materials"
          icon={FileText}
          href="/teacher/materials"
          color="purple"
        />
        <ActionCard
          title="View Analytics"
          description="Class performance insights"
          icon={TrendingUp}
          href="/teacher/analytics"
          color="orange"
        />
      </div>

      {/* Recent Activities */}
      <div className="card p-6">
        <h2 className="text-xl font-semibold mb-4">Recent Activities</h2>
        <div className="space-y-3">
          {recentActivities.length > 0 ? (
            recentActivities.map((activity, index) => (
              <ActivityItem key={index} activity={activity} />
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">No recent activities</p>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="card p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-600">{title}</p>
        <p className="text-2xl font-bold mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-lg bg-${color}-100`}>
        <Icon className={`h-6 w-6 text-${color}-600`} />
      </div>
    </div>
  </div>
);

const ActionCard = ({ title, description, icon: Icon, href, onClick, color }) => (
  <a
    href={href}
    className="card p-6 text-left hover:shadow-md transition-shadow cursor-pointer"
  >
    <div className={`w-12 h-12 bg-${color}-100 rounded-lg flex items-center justify-center mb-4`}>
      <Icon className={`h-6 w-6 text-${color}-600`} />
    </div>
    <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-600 text-sm">{description}</p>
  </a>
);

const ActivityItem = ({ activity }) => (
  <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
    <div className="flex items-center space-x-3">
      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
        <BookOpen className="h-4 w-4 text-blue-600" />
      </div>
      <div>
        <p className="font-medium text-gray-900">{activity.title}</p>
        <p className="text-sm text-gray-600">{activity.description}</p>
      </div>
    </div>
    <span className="text-sm text-gray-500">{activity.time}</span>
  </div>
);

export default TeacherDashboard;