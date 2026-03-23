import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Briefcase, MessageSquare, Video, BookOpen, FileText, Users, Building2, BarChart3, PlusCircle, LogOut, Shield } from 'lucide-react';

function Sidebar({ role, logout }) {
  const location = useLocation();

  const studentLinks = [
    { path: '/student/recommendations', label: 'Recommendations', icon: Home },
    { path: '/student/applications', label: 'My Applications', icon: FileText },
    { path: '/student/mentor', label: 'AI Mentor', icon: MessageSquare },
    { path: '/student/interview', label: 'Mock Interview', icon: Video },
    { path: '/student/courses', label: 'Courses', icon: BookOpen },
  ];

  const companyLinks = [
    { path: '/company/applicants', label: 'Applicants', icon: Users },
    { path: '/company/post', label: 'Post Internship', icon: PlusCircle },
    { path: '/company/diversity', label: 'Diversity Dashboard', icon: BarChart3 },
  ];

  const adminLinks = [
    { path: '/admin', label: 'Dashboard', icon: Home },
    { path: '/admin/companies', label: 'Manage Companies', icon: Building2 },
    { path: '/admin/logs', label: 'System Logs', icon: FileText },
  ];

  const links = role === 'student' ? studentLinks : role === 'company' ? companyLinks : adminLinks;

  return (
    <div className="w-64 bg-blue-900 text-white flex flex-col h-screen">
      <div className="p-6 border-b border-blue-800">
        <h1 className="text-xl font-bold">PM Internship AI</h1>
        <p className="text-sm text-blue-300 capitalize">{role} Portal</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                isActive
                  ? 'bg-orange-500 text-white'
                  : 'text-blue-100 hover:bg-blue-800'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-blue-800">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-blue-100 hover:bg-blue-800 transition w-full"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
