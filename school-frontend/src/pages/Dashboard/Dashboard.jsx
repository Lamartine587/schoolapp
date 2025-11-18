import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authService, assignmentService, progressService } from '../../services/api';
import { BookOpen, BarChart3, Award, Clock, Users, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load different data based on user role
      if (user?.role === 'teacher') {
        const response = await authService.getMe(); // Teacher dashboard data
        setDashboardData(response.data);
      } else if (user?.role === 'parent') {
        const response = await authService.getMe(); // Parent dashboard data
        setDashboardData(response.data);
      } else {
        // Student dashboard - load assignments and progress
        const [assignmentsResponse, progressResponse] = await Promise.all([
          assignmentService.getAssignments({ limit: 5, status: 'pending' }),
          progressService.getProgress()
        ]);
        
        setDashboardData({
          assignments: assignmentsResponse.data,
          progress: progressResponse.data
        });
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If user is a teacher, show teacher dashboard
  if (user?.role === 'teacher') {
    return <TeacherDashboard user={user} dashboardData={dashboardData} />;
  }

  // If user is a parent, show parent dashboard
  if (user?.role === 'parent') {
    return <ParentDashboard user={user} dashboardData={dashboardData} />;
  }

  // Default student dashboard
  return <StudentDashboard user={user} dashboardData={dashboardData} />;
};

// Student Dashboard Component
const StudentDashboard = ({ user, dashboardData }) => {
  const pendingAssignments = dashboardData?.assignments || [];
  const progress = dashboardData?.progress || [];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.name || 'Student'}!
        </h1>
        <p className="mt-2 text-gray-600">
          Here's your learning overview for today.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Assignments Due"
          value={pendingAssignments.length}
          icon={BookOpen}
          color="blue"
        />
        <StatCard
          title="Average Score"
          value={`${user?.progress?.averageScore || 0}%`}
          icon={BarChart3}
          color="green"
        />
        <StatCard
          title="Current Rank"
          value={`#${user?.ranking?.rank || 'N/A'}`}
          icon={Award}
          color="purple"
        />
        <StatCard
          title="Study Streak"
          value={`${user?.ranking?.streak?.current || 0} days`}
          icon={Clock}
          color="orange"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <ActionCard
          title="View Assignments"
          description="Check and submit your assignments"
          icon={BookOpen}
          href="/assignments"
          color="blue"
        />
        <ActionCard
          title="Track Progress"
          description="View your academic performance"
          icon={BarChart3}
          href="/progress"
          color="green"
        />
        <ActionCard
          title="Take Quiz"
          description="Test your knowledge"
          icon={Award}
          href="/quizzes"
          color="purple"
        />
        <ActionCard
          title="Study Materials"
          description="Access learning resources"
          icon={BookOpen}
          href="/study-materials"
          color="orange"
        />
      </div>

      {/* Recent Assignments */}
      <div className="card p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Pending Assignments</h2>
        <div className="space-y-3">
          {pendingAssignments.length > 0 ? (
            pendingAssignments.slice(0, 5).map((assignment) => (
              <ActivityItem
                key={assignment._id}
                title={assignment.title}
                description={`Due: ${new Date(assignment.dueDate).toLocaleDateString()}`}
                time={assignment.subject?.name}
                type="assignment"
              />
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">No pending assignments</p>
          )}
        </div>
      </div>

      {/* Recent Progress */}
      <div className="card p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Progress</h2>
        <div className="space-y-3">
          {progress.length > 0 ? (
            progress.slice(0, 5).map((item) => (
              <ActivityItem
                key={item._id}
                title={item.subject?.name || 'Study Session'}
                description={item.topic || 'Progress updated'}
                time={`Score: ${item.score || 0}%`}
                type="progress"
              />
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">No recent progress</p>
          )}
        </div>
      </div>
    </div>
  );
};

// Teacher Dashboard Component
const TeacherDashboard = ({ user, dashboardData }) => {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome, {user?.name || 'Teacher'}!
        </h1>
        <p className="mt-2 text-gray-600">
          Manage your classes and track student progress.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="Total Students"
          value={user?.teacherStats?.totalStudents || 0}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Active Assignments"
          value={user?.teacherStats?.activeAssignments || 0}
          icon={BookOpen}
          color="green"
        />
        <StatCard
          title="Pending Grading"
          value={user?.teacherStats?.pendingSubmissions || 0}
          icon={BarChart3}
          color="orange"
        />
        <StatCard
          title="Class Average"
          value={`${user?.teacherStats?.averageClassScore || 0}%`}
          icon={TrendingUp}
          color="purple"
        />
      </div>

      <div className="card p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <ActionCard
            title="Create Assignment"
            description="Create new assignments"
            icon={BookOpen}
            href="/teacher/assignments"
            color="blue"
          />
          <ActionCard
            title="Manage Students"
            description="View student progress"
            icon={Users}
            href="/teacher/students"
            color="green"
          />
          <ActionCard
            title="Upload Materials"
            description="Share study resources"
            icon={BarChart3}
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
      </div>
    </div>
  );
};

// Parent Dashboard Component
const ParentDashboard = ({ user, dashboardData }) => {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome, {user?.name || 'Parent'}!
        </h1>
        <p className="mt-2 text-gray-600">
          Monitor your children's academic progress.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Children"
          value={user?.parentStats?.childrenCount || 0}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Average Score"
          value={`${user?.parentStats?.averageScore || 0}%`}
          icon={TrendingUp}
          color="green"
        />
        <StatCard
          title="Assignments Due"
          value={user?.parentStats?.assignmentsDue || 0}
          icon={BookOpen}
          color="orange"
        />
      </div>

      <div className="card p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Access</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <ActionCard
            title="Track Progress"
            description="View children's performance"
            icon={TrendingUp}
            href="/parent/progress"
            color="blue"
          />
          <ActionCard
            title="View Reports"
            description="Academic reports"
            icon={BarChart3}
            href="/parent/reports"
            color="green"
          />
          <ActionCard
            title="Contact Teachers"
            description="Message teachers"
            icon={Users}
            href="/parent/contact"
            color="purple"
          />
        </div>
      </div>
    </div>
  );
};

// Reusable Components
const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="card p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-lg bg-${color}-100`}>
        <Icon className={`h-6 w-6 text-${color}-600`} />
      </div>
    </div>
  </div>
);

const ActionCard = ({ title, description, icon: Icon, href, color }) => (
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

const ActivityItem = ({ title, description, time, type }) => (
  <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
    <div className="flex items-center space-x-3">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
        type === 'assignment' ? 'bg-blue-100' :
        type === 'progress' ? 'bg-green-100' : 'bg-purple-100'
      }`}>
        <BookOpen className={`h-4 w-4 ${
          type === 'assignment' ? 'text-blue-600' :
          type === 'progress' ? 'text-green-600' : 'text-purple-600'
        }`} />
      </div>
      <div>
        <p className="font-medium text-gray-900">{title}</p>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
    </div>
    <span className="text-sm text-gray-500">{time}</span>
  </div>
);

export default Dashboard;