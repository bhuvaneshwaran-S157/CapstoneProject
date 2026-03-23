import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Building2 } from 'lucide-react';
import client from '../../api/client';

function ManageCompanies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const response = await client.get('/admin/companies');
      setCompanies(response.data);
    } catch (error) {
      console.error('Error fetching companies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (companyId) => {
    try {
      await client.put(`/admin/companies/${companyId}/approve`);
      alert('Company approved successfully!');
      fetchCompanies();
    } catch (error) {
      console.error('Error approving company:', error);
    }
  };

  const handleDeactivate = async (companyId) => {
    try {
      await client.put(`/admin/companies/${companyId}/deactivate`);
      alert('Company deactivated successfully!');
      fetchCompanies();
    } catch (error) {
      console.error('Error deactivating company:', error);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-blue-900 mb-6">Manage Companies</h1>
      
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-blue-900 text-white">
            <tr>
              <th className="px-6 py-4 text-left">Company</th>
              <th className="px-6 py-4 text-left">Industry</th>
              <th className="px-6 py-4 text-left">Location</th>
              <th className="px-6 py-4 text-center">Size</th>
              <th className="px-6 py-4 text-center">Status</th>
              <th className="px-6 py-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company) => (
              <tr key={company.company_id} className="border-b hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 p-2 rounded-full">
                      <Building2 size={20} className="text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{company.name}</p>
                      <p className="text-sm text-gray-600">{company.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-gray-700">{company.industry}</p>
                </td>
                <td className="px-6 py-4">
                  <p className="text-gray-700">{company.location}</p>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                    {company.size}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  {company.is_approved ? (
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium flex items-center justify-center gap-1">
                      <CheckCircle size={16} />
                      Approved
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium flex items-center justify-center gap-1">
                      <XCircle size={16} />
                      Pending
                    </span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2 justify-center">
                    {!company.is_approved ? (
                      <button
                        onClick={() => handleApprove(company.company_id)}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition text-sm font-medium"
                      >
                        Approve
                      </button>
                    ) : (
                      <button
                        onClick={() => handleDeactivate(company.company_id)}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition text-sm font-medium"
                      >
                        Deactivate
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ManageCompanies;
