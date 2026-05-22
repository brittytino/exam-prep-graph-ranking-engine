"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import { useCreatorSubmissions } from '@/features/creator-submissions/useCreatorSubmissions';
import { CheckCircle, XCircle } from 'lucide-react';

export function AdminCreatorSubmissions() {
  const [activeTab, setActiveTab] = useState('pending');
  const { submissions, isLoading, approveSubmission } = useCreatorSubmissions(activeTab === 'all' ? undefined : activeTab);

  const handleApprove = (id: string) => {
    const notes = prompt("Enter any review notes (optional):");
    approveSubmission(id, notes || "");
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]">
      <AdminHeader title="Creator Submissions" breadcrumbs={['Dashboard', 'Submissions']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Maker/Checker Approvals</h2>
            <p className="text-gray-500">Review and approve content submitted by creators.</p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
          <div className="border-b border-gray-200 px-6 py-4 flex gap-6">
            {['pending', 'approved', 'rejected', 'all'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors capitalize ${activeTab === tab
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 uppercase bg-gray-50/50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 font-medium">Content Type</th>
                  <th className="px-6 py-4 font-medium">Title/Description</th>
                  <th className="px-6 py-4 font-medium">Creator</th>
                  <th className="px-6 py-4 font-medium text-center">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  <tr><td colSpan={5} className="text-center py-8">Loading submissions...</td></tr>
                ) : submissions.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-8">No submissions found.</td></tr>
                ) : (
                  submissions.map(sub => (
                    <tr key={sub.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-4 font-medium text-gray-900">{sub.contentType}</td>
                      <td className="px-6 py-4 text-gray-600">{sub.title || sub.id}</td>
                      <td className="px-6 py-4 text-gray-600">{sub.creatorId}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex px-2.5 py-1 rounded text-xs font-medium uppercase ${
                          sub.status === 'approved' ? 'bg-green-50 text-green-600' :
                          sub.status === 'rejected' ? 'bg-red-50 text-red-600' :
                          'bg-orange-50 text-orange-600'
                        }`}>
                          {sub.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {sub.status === 'pending' && (
                          <button
                            onClick={() => handleApprove(sub.id)}
                            className="text-blue-600 hover:text-blue-800 text-xs font-bold px-3 py-1 bg-blue-50 rounded"
                          >
                            Approve/Reject
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
