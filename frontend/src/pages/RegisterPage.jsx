import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Building2 } from 'lucide-react';
import client from '../api/client';

function RegisterPage({ onLogin }) {
  const [activeTab, setActiveTab] = useState('student');
  const [formData, setFormData] = useState({});
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (activeTab === 'student') {
        const response = await client.post('/auth/student/register', {
          ...formData,
          skills: formData.skills?.split(',').map(s => s.trim()) || [],
          cgpa: parseFloat(formData.cgpa),
        });
        onLogin({ id: response.data.id, name: response.data.name, role: 'student' }, response.data.token);
        navigate('/student');
      } else {
        await client.post('/auth/company/register', formData);
        alert('Company registered successfully! Awaiting admin approval.');
        navigate('/login');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-blue-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-8">
        <h1 className="text-3xl font-bold text-center text-blue-900 mb-2">Create Account</h1>
        <p className="text-center text-gray-600 mb-8">Join PM Internship AI Allocator</p>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('student')}
            className={`flex-1 py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition ${
              activeTab === 'student' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            <User size={18} />
            <span className="font-medium">Student</span>
          </button>
          <button
            onClick={() => setActiveTab('company')}
            className={`flex-1 py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition ${
              activeTab === 'company' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            <Building2 size={18} />
            <span className="font-medium">Company</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === 'student' ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <input name="name" placeholder="Full Name" onChange={handleChange} className="px-4 py-2 border rounded-lg" required />
                <input name="email" type="email" placeholder="Email" onChange={handleChange} className="px-4 py-2 border rounded-lg" required />
              </div>
              <input name="password" type="password" placeholder="Password" onChange={handleChange} className="px-4 py-2 border rounded-lg w-full" required />
              <input name="skills" placeholder="Skills (comma-separated)" onChange={handleChange} className="px-4 py-2 border rounded-lg w-full" required />
              <input name="career_goals" placeholder="Career Goals" onChange={handleChange} className="px-4 py-2 border rounded-lg w-full" required />
              <div className="grid grid-cols-2 gap-4">
                <input name="location_preference" placeholder="Location Preference" onChange={handleChange} className="px-4 py-2 border rounded-lg" required />
                <select name="gender" onChange={handleChange} className="px-4 py-2 border rounded-lg" required>
                  <option value="">Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <select name="college_tier" onChange={handleChange} className="px-4 py-2 border rounded-lg" required>
                  <option value="">College Tier</option>
                  <option value="Tier1">Tier 1</option>
                  <option value="Tier2">Tier 2</option>
                  <option value="Tier3">Tier 3</option>
                </select>
                <input name="background" placeholder="Background" onChange={handleChange} className="px-4 py-2 border rounded-lg" required />
                <input name="cgpa" type="number" step="0.01" placeholder="CGPA" onChange={handleChange} className="px-4 py-2 border rounded-lg" required />
              </div>
              <select name="preferred_company_size" onChange={handleChange} className="px-4 py-2 border rounded-lg w-full" required>
                <option value="">Preferred Company Size</option>
                <option value="Startup">Startup</option>
                <option value="MNC">MNC</option>
                <option value="Any">Any</option>
              </select>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <input name="name" placeholder="Company Name" onChange={handleChange} className="px-4 py-2 border rounded-lg" required />
                <input name="email" type="email" placeholder="Email" onChange={handleChange} className="px-4 py-2 border rounded-lg" required />
              </div>
              <input name="password" type="password" placeholder="Password" onChange={handleChange} className="px-4 py-2 border rounded-lg w-full" required />
              <div className="grid grid-cols-2 gap-4">
                <input name="industry" placeholder="Industry" onChange={handleChange} className="px-4 py-2 border rounded-lg" required />
                <select name="size" onChange={handleChange} className="px-4 py-2 border rounded-lg" required>
                  <option value="">Company Size</option>
                  <option value="Startup">Startup</option>
                  <option value="MNC">MNC</option>
                </select>
              </div>
              <input name="location" placeholder="Location" onChange={handleChange} className="px-4 py-2 border rounded-lg w-full" required />
              <textarea name="description" placeholder="Company Description" onChange={handleChange} className="px-4 py-2 border rounded-lg w-full" rows="3" required />
            </>
          )}

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button type="submit" className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition">
            Register
          </button>
        </form>

        <p className="text-center text-gray-600 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-orange-500 font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;
