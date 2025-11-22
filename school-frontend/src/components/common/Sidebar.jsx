// src/components/common/Sidebar.jsx
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Home, 
  BookOpen, 
  ClipboardList, 
  Users, 
  BarChart3, 
  FileText, 
  Bell, 
  Settings,
  X,
  GraduationCap,
  UserCheck,
  Shield
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const location = useLocation();

  const studentMenu = [
    { name: 'Dashboard', href: '/student', icon: Home },
    { name: 'Subjects', href: '/student/subjects', icon: BookOpen },
    { name: 'Assignments', href: '/student/assignments', icon: ClipboardList },
    { name: 'Quizzes', href: '/student/quizzes', icon: FileText },
    { name: 'Progress', href: '/student/progress', icon: BarChart3 },
    { name: 'Study Materials', href: '/student/materials', icon: BookOpen },
  ];

  const teacherMenu = [
    { name: 'Dashboard', href: '/teacher', icon: Home },
    { name: 'Students', href: '/teacher/students', icon: Users },
    { name: 'Assignments', href: '/teacher/assignments', icon: ClipboardList },
    { name: 'Quizzes', href: '/teacher/quizzes', icon: FileText },
    { name: 'Analytics', href: '/teacher/analytics', icon: BarChart3 },
    { name: 'Study Materials', href: '/teacher/materials', icon: BookOpen },
  ];

  const parentMenu = [
    { name: 'Dashboard', href: '/parent', icon: Home },
    { name: 'Children', href: '/parent/children', icon: Users },
    { name: 'Progress', href: '/parent/progress', icon: BarChart3 },
    { name: 'Attendance', href: '/parent/attendance', icon: UserCheck },
    { name: 'Communications', href: '/parent/communications', icon: Bell },
  ];

  const commonMenu = [
    { name: 'Notifications', href: '/notifications', icon: Bell },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  const getMenuItems = () => {
    switch (user?.role) {
      case 'student': return [...studentMenu, ...commonMenu];
      case 'teacher': return [...teacherMenu, ...commonMenu];
      case 'parent': return [...parentMenu, ...commonMenu];
      case 'admin': return [...teacherMenu, ...commonMenu];
      default: return [];
    }
  };

  const getRoleIcon = () => {
    switch (user?.role) {
      case 'student': return <GraduationCap className="h-6 w-6 text-success-600" />;
      case 'teacher': return <Shield className="h-6 w-6 text-primary-600" />;
      case 'parent': return <Users className="h-6 w-6 text-orange-600" />;
      default: return <GraduationCap className="h-6 w-6 text-gray-600" />;
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-primary-600 to-success-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">J</span>
              </div>
              <div>
                <h1 className="text-lg font-bold text-dark-900">Jipange Learn</h1>
                <p className="text-xs text-dark-500 capitalize">{user?.role}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden p-1 rounded-md hover:bg-gray-100"
            >
              <X className="h-5 w-5 text-dark-500" />
            </button>
          </div>

          {/* User Info */}
          <div className="p-4 border-b">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                {getRoleIcon()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-dark-900 truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-dark-500 truncate">
                  {user?.email}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {getMenuItems().map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  onClick={() => window.innerWidth < 1024 && onClose()}
                  className={`
                    flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                    ${isActive 
                      ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-700' 
                      : 'text-dark-600 hover:bg-gray-50 hover:text-dark-900'
                    }
                  `}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t">
            <div className="text-xs text-dark-500 text-center">
              © 2024 Jipange Learn
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;