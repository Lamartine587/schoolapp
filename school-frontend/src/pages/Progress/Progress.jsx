import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { progressService } from '../../services/api';
import { TrendingUp, Award, Clock, BookOpen, BarChart3 } from 'lucide-react';

const Progress = () => {
  const { user } = useAuth();
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState('all');

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const response = await progressService.getProgress();
      setProgress(response.data || []);
    } catch (error) {
      console.error('Failed to load progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProgress = selectedSubject === 'all' 
    ? progress 
    : progress.filter(p => p.subject?.name === selectedSubject);

  const subjects = [...new Set(progress.map(p => p.subject?.name).filter(Boolean))];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Progress</h1>
        <p className="text-gray-600">Track your academic performance and achievements</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="Overall Average"
          value={`${user?.progress?.averageScore || 0}%`}
          icon={TrendingUp}
          color="blue"
        />
        <StatCard
          title="Rank"
          value={`#${user?.ranking?.rank || 'N/A'}`}
          icon={Award}
          color="green"
        />
        <StatCard
          title="Study Time"
          value={`${Math.round((user?.progress?.totalStudyTime || 0) / 60)}h`}
          icon={Clock}
          color="purple"
        />
        <StatCard
          title="Assignments"
          value={user?.progress?.assignmentsCompleted || 0}
          icon={BookOpen}
          color="orange"
        />
      </div>

      {/* Subject Filter */}
      {subjects.length > 0 && (
        <div className="card p-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedSubject('all')}
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                selectedSubject === 'all'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Subjects
            </button>
            {subjects.map(subject => (
              <button
                key={subject}
                onClick={() => setSelectedSubject(subject)}
                className={`px-4 py-2 rounded-full text-sm font-medium ${
                  selectedSubject === subject
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {subject}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Progress List */}
      <div className="space-y-4">
        {filteredProgress.length > 0 ? (
          filteredProgress.map((item) => (
            <ProgressCard key={item._id} progress={item} />
          ))
        ) : (
          <div className="card p-8 text-center">
            <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">No progress data</h3>
            <p className="mt-2 text-gray-600">
              {selectedSubject === 'all' 
                ? "You haven't recorded any progress yet."
                : `No progress data for ${selectedSubject}`
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const ProgressCard = ({ progress }) => (
  <div className="card p-6">
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
          <BookOpen className="h-6 w-6 text-blue-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">{progress.subject?.name || 'General'}</h3>
          <p className="text-gray-600">{progress.topic || 'Study Session'}</p>
          <p className="text-sm text-gray-500">
            Last updated: {new Date(progress.updatedAt).toLocaleDateString()}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-2xl font-bold text-gray-900">{progress.score || 0}%</p>
        <p className="text-sm text-gray-600">Score</p>
      </div>
    </div>
    
    {/* Quiz Results */}
    {progress.quizResults && progress.quizResults.length > 0 && (
      <div className="mt-4 border-t pt-4">
        <h4 className="font-medium text-gray-900 mb-2">Recent Quizzes</h4>
        <div className="space-y-2">
          {progress.quizResults.slice(0, 3).map((quiz, index) => (
            <div key={index} className="flex justify-between items-center text-sm">
              <span>{quiz.quiz?.title}</span>
              <span className={`font-medium ${
                quiz.score >= 80 ? 'text-green-600' :
                quiz.score >= 60 ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {quiz.score}%
              </span>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);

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

export default Progress;