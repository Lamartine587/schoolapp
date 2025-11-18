import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './utils/ProtectedRoute';
import Layout from './components/Layout/Layout';

// Auth Pages
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

// Main Pages
import Dashboard from './pages/Dashboard/Dashboard';
import Assignments from './pages/Assignments/Assignments';
import Progress from './pages/Progress/Progress';
import Profile from './pages/Profile/Profile';

// Teacher Pages
import TeacherDashboard from './pages/Teacher/TeacherDashboard';
import TeacherAssignments from './pages/Teacher/TeacherAssignments';
import TeacherStudents from './pages/Teacher/TeacherStudents';

// Parent Pages
import ParentProgress from './pages/Progress/ParentProgress';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Student Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/assignments" element={
            <ProtectedRoute>
              <Layout>
                <Assignments />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/progress" element={
            <ProtectedRoute>
              <Layout>
                <Progress />
              </Layout>
            </ProtectedRoute>
          } />

          {/* Teacher Routes */}
          <Route path="/teacher" element={
            <ProtectedRoute requiredRole="teacher">
              <Layout>
                <TeacherDashboard />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/teacher/assignments" element={
            <ProtectedRoute requiredRole="teacher">
              <Layout>
                <TeacherAssignments />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/teacher/students" element={
            <ProtectedRoute requiredRole="teacher">
              <Layout>
                <TeacherStudents />
              </Layout>
            </ProtectedRoute>
          } />

          {/* Parent Routes */}
          <Route path="/parent/progress" element={
            <ProtectedRoute requiredRole="parent">
              <Layout>
                <ParentProgress />
              </Layout>
            </ProtectedRoute>
          } />

          {/* Common Routes */}
          <Route path="/profile" element={
            <ProtectedRoute>
              <Layout>
                <Profile />
              </Layout>
            </ProtectedRoute>
          } />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;