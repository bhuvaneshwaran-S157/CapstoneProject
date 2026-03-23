import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import client from '../../api/client';

function DiversityDashboard({ companyId }) {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplicants();
  }, [companyId]);

  const fetchApplicants = async () => {
    try {
      const response = await client.get(`/companies/${companyId}/applicants`);
      setApplicants(response.data);
    } catch (error) {
      console.error('Error fetching applicants:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGenderData = () => {
    const genderCount = {};
    applicants.forEach((app) => {
      const gender = app.gender || 'Unknown';
      genderCount[gender] = (genderCount[gender] || 0) + 1;
    });
    return Object.keys(genderCount).map((key) => ({ name: key, value: genderCount[key] }));
  };

  const getTierData = () => {
    const tierCount = {};
    applicants.forEach((app) => {
      const tier = app.college_tier || 'Unknown';
      tierCount[tier] = (tierCount[tier] || 0) + 1;
    });
    return Object.keys(tierCount).map((key) => ({ name: key, value: tierCount[key] }));
  };

  const COLORS = ['#FF9933', '#0A3D62', '#82ca9d', '#ffc658', '#8884d8'];

  if (loading) return <div className="p-8">Loading...</div>;

  const genderData = getGenderData();
  const tierData = getTierData();

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-blue-900 mb-6">Diversity Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Applicants</h3>
          <p className="text-4xl font-bold text-orange-500">{applicants.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Shortlisted</h3>
          <p className="text-4xl font-bold text-yellow-500">
            {applicants.filter((a) => a.status === 'Shortlisted').length}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Selected</h3>
          <p className="text-4xl font-bold text-green-500">
            {applicants.filter((a) => a.status === 'Selected').length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Gender Distribution</h2>
          {genderData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {genderData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-12">No data available</p>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">College Tier Distribution</h2>
          {tierData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={tierData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {tierData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-12">No data available</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default DiversityDashboard;
