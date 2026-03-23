import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Recommendations from './pages/student/Recommendations';
import MentorChat from './pages/student/MentorChat';
import MockInterview from './pages/student/MockInterview';
import Courses from './pages/student/Courses';
import MyApplications from './pages/student/MyApplications';
import PostInternship from './pages/company/PostInternship';
import Applicants from './pages/company/Applicants';
import DiversityDashboard from './pages/company/DiversityDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageCompanies from './pages/admin/ManageCompanies';
import SystemLogs from './pages/admin/SystemLogs';
import Sidebar from './components/Sidebar';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    const storedToken = localStorage.getItem('token');
    if (storedUser && storedToken) {
      setCurrentUser(JSON.parse(storedUser));
      setToken(storedToken);
    }
  }, []);

  const login = (userData, authToken) => {
    setCurrentUser(userData);
    setToken(authToken);
    localStorage.setItem('currentUser', JSON.stringify(userData));
    localStorage.setItem('token', authToken);
  };

  const logout = () => {
    setCurrentUser(null);
    setToken(null);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
  };

  const ProtectedRoute = ({ children, allowedRoles }) => {
    if (!token || !currentUser) {
      return <Navigate to="/login" />;
    }
    if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
      return <Navigate to="/login" />;
    }
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar role={currentUser.role} logout={logout} />
        <div className="flex-1 overflow-auto">{children}</div>
      </div>
    );
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={token ? <Navigate to={`/${currentUser?.role}`} /> : <LoginPage onLogin={login} />} />
        <Route path="/register" element={<RegisterPage onLogin={login} />} />
        
        <Route path="/student" element={<ProtectedRoute allowedRoles={['student']}><Recommendations userId={currentUser?.id} /></ProtectedRoute>} />
        <Route path="/student/recommendations" element={<ProtectedRoute allowedRoles={['student']}><Recommendations userId={currentUser?.id} /></ProtectedRoute>} />
        <Route path="/student/applications" element={<ProtectedRoute allowedRoles={['student']}><MyApplications userId={currentUser?.id} /></ProtectedRoute>} />
        <Route path="/student/mentor" element={<ProtectedRoute allowedRoles={['student']}><MentorChat userId={currentUser?.id} /></ProtectedRoute>} />
        <Route path="/student/interview" element={<ProtectedRoute allowedRoles={['student']}><MockInterview userId={currentUser?.id} /></ProtectedRoute>} />
        <Route path="/student/courses" element={<ProtectedRoute allowedRoles={['student']}><Courses userId={currentUser?.id} /></ProtectedRoute>} />
        
        <Route path="/company" element={<ProtectedRoute allowedRoles={['company']}><Applicants companyId={currentUser?.id} /></ProtectedRoute>} />
        <Route path="/company/applicants" element={<ProtectedRoute allowedRoles={['company']}><Applicants companyId={currentUser?.id} /></ProtectedRoute>} />
        <Route path="/company/post" element={<ProtectedRoute allowedRoles={['company']}><PostInternship companyId={currentUser?.id} /></ProtectedRoute>} />
        <Route path="/company/diversity" element={<ProtectedRoute allowedRoles={['company']}><DiversityDashboard companyId={currentUser?.id} /></ProtectedRoute>} />
        
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/companies" element={<ProtectedRoute allowedRoles={['admin']}><ManageCompanies /></ProtectedRoute>} />
        <Route path="/admin/logs" element={<ProtectedRoute allowedRoles={['admin']}><SystemLogs /></ProtectedRoute>} />
        
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
