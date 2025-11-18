import { useState, useEffect } from 'react';
import { parentService } from '../../services/api';
import { Users, TrendingUp, AlertCircle, Award } from 'lucide-react';

const ParentProgress = () => {
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [childProgress, setChildProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadChildren();
  }, []);

  const loadChildren = async () => {
    try {
      const response = await parentService.getDashboard();
      setChildren(response.data?.children || []);
      if (response.data?.children?.length > 0) {
        setSelectedChild(response.data.children[0]._id);
        loadChildProgress(response.data.children[0]._id);
      }
    } catch (error) {
      console.error('Failed to load children:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadChildProgress = async (childId) => {
    try {
      const response = await parentService.getChildProgress(childId);
      setChildProgress(response.data);
    } catch (error) {
      console.error('Failed to load child progress:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Child Progress Tracking</h1>
        <p className="text-gray-600">Monitor your children's academic performance</p>
      </div>

      {/* Child Selection */}
      {children.length > 0 && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Select Child</h2>
          <div className="flex flex-wrap gap-3">
            {children.map(child => (
              <button
                key={child._id}
                onClick={() => {
                  setSelectedChild(child._id);
                  loadChildProgress(child._id);
                }}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg border-2 transition-colors ${
                  selectedChild === child._id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Users className="h-5 w-5 text-gray-600" />
                <div className="text-left">
                  <p className="font-medium text-gray-900">{child.name}</p>
                  <p className="text-sm text-gray-600">{child.profile?.grade}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {childProgress ? (
        <>
          {/* Progress Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              title="Overall Average"
              value={`${childProgress.child?.progress?.averageScore || 0}%`}
              icon={TrendingUp}
              color="blue"
            />
            <StatCard
              title="Rank"
              value={`#${childProgress.child?.ranking?.rank || 'N/A'}`}
              icon={Award}
              color="green"
            />
            <StatCard
              title="Assignments"
              value={childProgress.child?.progress?.assignmentsCompleted || 0}
              icon={Users}
              color="purple"
            />
          </div>

          {/* Recent Assignments */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold mb-4">Recent Assignments</h2>
            <div className="space-y-3">
              {childProgress.assignments?.slice(0, 5).map(assignment => (
                <div key={assignment._id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{assignment.title}</p>
                    <p className="text-sm text-gray-600">
                      {assignment.subject?.name} • Due {new Date(assignment.dueDate).toLocaleDateString()}
                    </p>
                    {assignment.submission && (
                      <p className="text-sm text-gray-600">
                        Submitted: {new Date(assignment.submission.submittedAt).toLocaleDateString()}
                        {assignment.submission.grade && (
                          <span className="ml-2 font-medium">
                            Grade: {assignment.submission.grade}/{assignment.maxPoints}
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    assignment.submission?.status === 'graded' ? 'bg-green-100 text-green-800' :
                    assignment.submission?.status === 'submitted' ? 'bg-blue-100 text-blue-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {assignment.submission?.status || 'Not submitted'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="card p-6 text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-gray-400 mb-3" />
          <p className="text-gray-600">No child progress data available</p>
        </div>
      )}
    </div>
  );
};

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

export default ParentProgress;