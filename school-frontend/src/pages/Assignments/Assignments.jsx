import { useState, useEffect } from 'react';
import { assignmentService } from '../../services/api';
import { BookOpen, Clock, Search, Filter, FileText } from 'lucide-react';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    subject: '',
    search: ''
  });

  useEffect(() => {
    loadAssignments();
  }, [filters]);

  const loadAssignments = async () => {
    try {
      const response = await assignmentService.getAssignments(filters);
      setAssignments(response.data || []);
    } catch (error) {
      console.error('Failed to load assignments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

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
        <h1 className="text-3xl font-bold text-gray-900">Assignments</h1>
        <p className="text-gray-600">View and submit your assignments</p>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search assignments..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full"
              />
            </div>
          </div>
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="submitted">Submitted</option>
            <option value="graded">Graded</option>
            <option value="overdue">Overdue</option>
          </select>
          <select
            value={filters.subject}
            onChange={(e) => handleFilterChange('subject', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Subjects</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Physics">Physics</option>
            <option value="Chemistry">Chemistry</option>
            <option value="Biology">Biology</option>
          </select>
        </div>
      </div>

      {/* Assignments List */}
      <div className="space-y-4">
        {assignments.length > 0 ? (
          assignments.map((assignment) => (
            <AssignmentCard 
              key={assignment._id} 
              assignment={assignment} 
              onUpdate={loadAssignments}
            />
          ))
        ) : (
          <div className="card p-8 text-center">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">No assignments</h3>
            <p className="mt-2 text-gray-600">
              There are no assignments matching your filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const AssignmentCard = ({ assignment, onUpdate }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted':
        return 'bg-green-100 text-green-800';
      case 'graded':
        return 'bg-blue-100 text-blue-800';
      case 'overdue':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const handleSubmit = async () => {
    // Handle assignment submission
    try {
      // This would open a submission modal or page
      console.log('Submitting assignment:', assignment._id);
    } catch (error) {
      console.error('Failed to submit assignment:', error);
    }
  };

  return (
    <div className="card p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-lg font-semibold text-gray-900">
              {assignment.title}
            </h3>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(assignment.status)}`}>
              {assignment.status}
            </span>
          </div>
          
          <p className="text-gray-600 mb-2">{assignment.description}</p>
          
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <BookOpen className="h-4 w-4" />
              <span>{assignment.subject?.name}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>Due {new Date(assignment.dueDate).toLocaleDateString()}</span>
            </div>
            {assignment.maxPoints && (
              <span>Points: {assignment.maxPoints}</span>
            )}
          </div>

          {assignment.studentSubmission && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm font-medium text-gray-900">Your Submission</p>
              <p className="text-sm text-gray-600">
                Submitted on {new Date(assignment.studentSubmission.submittedAt).toLocaleDateString()}
                {assignment.studentSubmission.grade && (
                  <span className="ml-2 font-medium">
                    Grade: {assignment.studentSubmission.grade}/{assignment.maxPoints}
                  </span>
                )}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => {/* Navigate to assignment details */}}
            className="btn btn-secondary"
          >
            View Details
          </button>
          
          {assignment.status === 'pending' && (
            <button
              onClick={handleSubmit}
              className="btn btn-primary"
            >
              Submit
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Assignments;