import React, { useState, useEffect } from 'react';
import { Users, Building2, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import client from '../../api/client';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await client.get('/admin/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  const cards = [
    {
      title: 'Total Students',
      value: stats?.total_students || 0,
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      title: 'Total Companies',
      value: stats?.total_companies || 0,
      icon: Building2,
      color: 'bg-purple-500',
    },
    {
      title: 'Total Applications',
      value: stats?.total_applications || 0,
      icon: FileText,
      color: 'bg-orange-500',
    },
    {
      title: 'Placements',
      value: stats?.total_placements || 0,
      icon: CheckCircle,
      color: 'bg-green-500',
    },
    {
      title: 'Pending Approvals',
      value: stats?.pending_approvals || 0,
      icon: AlertCircle,
      color: 'bg-red-500',
    },
  ];

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-blue-900 mb-6">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
              <div className="flex items-center justify-between mb-4">
                <div className={`${card.color} p-3 rounded-lg`}>
                  <Icon size={24} className="text-white" />
                </div>
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">{card.title}</h3>
              <p className="text-3xl font-bold text-gray-800">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/admin/companies"
            className="p-4 border-2 border-orange-500 rounded-lg text-center hover:bg-orange-50 transition"
          >
            <p className="font-semibold text-orange-500">Manage Companies</p>
          </a>
          <a
            href="/admin/logs"
            className="p-4 border-2 border-blue-500 rounded-lg text-center hover:bg-blue-50 transition"
          >
            <p className="font-semibold text-blue-500">View System Logs</p>
          </a>
          <div className="p-4 border-2 border-gray-300 rounded-lg text-center">
            <p className="font-semibold text-gray-500">Export Reports</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
