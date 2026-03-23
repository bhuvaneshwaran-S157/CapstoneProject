import React, { useState, useEffect } from 'react';
import { BookOpen, Clock, Award, CheckCircle } from 'lucide-react';
import client from '../../api/client';

function Courses({ userId }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, [userId]);

  const fetchCourses = async () => {
    try {
      const response = await client.get(`/students/${userId}/courses`);
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (courseId) => {
    try {
      const response = await client.post(`/students/${userId}/courses/${courseId}/complete`);
      alert(`Course completed! Certificate Hash: ${response.data.certificate_hash}`);
      fetchCourses();
    } catch (error) {
      console.error('Error completing course:', error);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-blue-900 mb-6">Learning Courses</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {courses.map((course) => (
          <div key={course.course_id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-orange-100 p-3 rounded-lg">
                  <BookOpen size={24} className="text-orange-500" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-800">{course.title}</h3>
                  <span className="text-sm text-gray-600">{course.skill_tag}</span>
                </div>
              </div>
              {course.completed && (
                <CheckCircle size={24} className="text-green-500" />
              )}
            </div>

            <p className="text-gray-600 mb-4">{course.description}</p>

            <div className="flex items-center text-sm text-gray-600 mb-4">
              <Clock size={16} className="mr-2" />
              {course.duration_hours} hours
            </div>

            {course.completed ? (
              <div className="space-y-3">
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Award size={20} className="text-green-600" />
                    <span className="font-semibold text-green-800">Certificate Earned</span>
                  </div>
                  <p className="text-xs text-gray-600 break-all">
                    Hash: {course.certificate_hash}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Completed: {new Date(course.completed_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ) : (
              <button
                onClick={() => handleComplete(course.course_id)}
                className="w-full bg-orange-500 text-white py-2 rounded-lg font-semibold hover:bg-orange-600 transition"
              >
                Mark as Complete
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Courses;
