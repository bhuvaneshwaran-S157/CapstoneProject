import React, { useState, useEffect } from 'react';
import { MapPin, Calendar, DollarSign, Clock, Briefcase } from 'lucide-react';
import client from '../../api/client';
import MatchScoreBadge from '../../components/MatchScoreBadge';

function Recommendations({ userId }) {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecommendations();
  }, [userId]);

  const fetchRecommendations = async () => {
    try {
      const response = await client.get(`/students/${userId}/recommendations`);
      setInternships(response.data);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (internshipId) => {
    try {
      await client.post(`/students/${userId}/apply/${internshipId}`);
      alert('Application submitted successfully!');
      fetchRecommendations();
    } catch (error) {
      alert(error.response?.data?.detail || 'Failed to apply');
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-blue-900 mb-6">Recommended Internships</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {internships.map((internship) => (
          <div key={internship.internship_id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold text-gray-800">{internship.title}</h3>
              <MatchScoreBadge score={internship.match_score} />
            </div>
            
            <p className="text-gray-600 font-medium mb-2">{internship.company_name}</p>
            
            <div className="space-y-2 mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <MapPin size={16} className="mr-2" />
                {internship.location}
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <DollarSign size={16} className="mr-2" />
                ₹{internship.stipend?.toLocaleString()}/month
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Clock size={16} className="mr-2" />
                {internship.duration_weeks} weeks
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Briefcase size={16} className="mr-2" />
                {internship.sector}
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Calendar size={16} className="mr-2" />
                Deadline: {new Date(internship.deadline).toLocaleDateString()}
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Required Skills:</p>
              <div className="flex flex-wrap gap-2">
                {internship.required_skills?.map((skill, idx) => (
                  <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <button
              onClick={() => handleApply(internship.internship_id)}
              className="w-full bg-orange-500 text-white py-2 rounded-lg font-semibold hover:bg-orange-600 transition"
            >
              Apply Now
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Recommendations;
