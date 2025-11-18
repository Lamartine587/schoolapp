import { useNavigate } from 'react-router-dom';
import { 
  BookOpen, 
  BarChart3, 
  Award, 
  Clock,
  TrendingUp
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { profileService, assignmentService } from '../../services/api';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentAssignments, setRecentAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsData, assignmentsData] = await Promise.all([
        profileService.getUserStats(),
        assignmentService.getAssignments({ limit: 5 })
      ]);
      
      setStats(statsData.data);
      setRecentAssignments(assignmentsData.data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'View Assignments',
      description: 'Check and submit your assignments',
      icon: BookOpen,
      action: () => navigate('/assignments'),
      color: 'bg-blue-500'
    },
    {
      title: 'Take Quiz',
      description: 'Test your knowledge with quizzes',
      icon: Award,
      action: () => navigate('/quizzes'),
      color: 'bg-green-500'
    },
    {
      title: 'View Progress',
      description: 'Track your learning journey',
      icon: TrendingUp,
      action: () => navigate('/progress'),
      color: 'bg-purple-500'
    },
    {
      title: 'Study Materials',
      description: 'Access learning resources',
      icon: BookOpen,
      action: () => navigate('/study-materials'),
      color: 'bg-orange-500'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome to your Dashboard!
        </h1>
        <p className="mt-2 text-gray-600">
          Here's what's happening with your education today.
        </p>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Overall Rank"
            value={stats.overallRank || 'N/A'}
            icon={Award}
            color="text-yellow-600"
            bgColor="bg-yellow-50"
          />
          <StatCard
            title="Study Streak"
            value={`${stats.streak || 0} days`}
            icon={TrendingUp}
            color="text-green-600"
            bgColor="bg-green-50"
          />
          <StatCard
            title="Average Score"
            value={`${stats.averageScore || 0}%`}
            icon={BarChart3}
            color="text-blue-600"
            bgColor="bg-blue-50"
          />
          <StatCard
            title="Study Time"
            value={`${Math.round((stats.totalStudyTime || 0) / 60)}h`}
            icon={Clock}
            color="text-purple-600"
            bgColor="bg-purple-50"
          />
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={action.action}
            className="card p-6 text-left hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center mb-4`}>
              <action.icon className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {action.title}
            </h3>
            <p className="text-gray-600 text-sm">
              {action.description}
            </p>
          </button>
        ))}
      </div>

      {/* Recent Assignments */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Recent Assignments</h2>
          <button 
            onClick={() => navigate('/assignments')}
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            View all
          </button>
        </div>
        
        <div className="space-y-4">
          {recentAssignments.length > 0 ? (
            recentAssignments.map((assignment) => (
              <div key={assignment._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">{assignment.title}</h3>
                  <p className="text-sm text-gray-600">
                    Due {new Date(assignment.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    assignment.status === 'submitted' 
                      ? 'bg-green-100 text-green-800'
                      : assignment.status === 'overdue'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {assignment.status}
                  </span>
                  <button
                    onClick={() => navigate(`/assignments/${assignment._id}`)}
                    className="btn btn-primary text-sm"
                  >
                    {assignment.status === 'pending' ? 'Submit' : 'View'}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">No assignments yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color, bgColor }) => (
  <div className="card p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-lg ${bgColor}`}>
        <Icon className={`h-6 w-6 ${color}`} />
      </div>
    </div>
  </div>
);

export default StudentDashboard;
