import React, { useState, useEffect } from 'react';
import { Building2, MapPin, DollarSign, Clock } from 'lucide-react';
import client from '../../api/client';
import MatchScoreBadge from '../../components/MatchScoreBadge';

function MyApplications({ userId }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, [userId]);

  const fetchApplications = async () => {
    try {
      const response = await client.get(`/students/${userId}/applications`);
      setApplications(response.data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Applied: 'bg-blue-100 text-blue-700',
      Shortlisted: 'bg-yellow-100 text-yellow-700',
      Selected: 'bg-green-100 text-green-700',
      Rejected: 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-blue-900 mb-6">My Applications</h1>
      
      {applications.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <p className="text-gray-600 text-lg">You haven't applied to any internships yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app.application_id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-2">
                    <h3 className="text-xl font-semibold text-gray-800">{app.title}</h3>
                    <MatchScoreBadge score={app.match_score} />
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-4">
                    <Building2 size={16} className="text-gray-500" />
                    <span className="text-gray-700 font-medium">{app.company_name}</span>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                    <div className="flex items-center">
                      <MapPin size={16} className="mr-1" />
                      {app.location}
                    </div>
                    <div className="flex items-center">
                      <DollarSign size={16} className="mr-1" />
                      ₹{app.stipend?.toLocaleString()}/month
                    </div>
                    <div className="flex items-center">
                      <Clock size={16} className="mr-1" />
                      Applied: {new Date(app.applied_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyApplications;
