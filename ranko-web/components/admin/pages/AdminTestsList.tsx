"use client";

import React, { useState } from 'react';
import { AdminHeader } from '../navbar/AdminHeader';
import {
  FileText, CheckCircle2, Edit3, Users, Search, Filter,
  ChevronDown, MoreVertical, ChevronLeft, ChevronRight,
  Plus, Upload, Eye, Edit, UserCheck, X, BarChart2, Clock
} from 'lucide-react';

const testsList = [
  { id: 'TEST-000124', title: 'TNPSC Group 4 Full Test 01', category: 'TNPSC Group 4', questions: 200, duration: '3h 00m', attempts: '25,342', status: 'Published', date: 'Jun 10, 2024' },
  { id: 'TEST-000125', title: 'TNPSC Group 2A Full Test 03', category: 'TNPSC Group 2A', questions: 150, duration: '2h 30m', attempts: '18,752', status: 'Published', date: 'Jun 09, 2024' },
  { id: 'TEST-000126', title: 'TNPSC Group 1 Full Test 02', category: 'TNPSC Group 1', questions: 200, duration: '3h 00m', attempts: '15,842', status: 'Published', date: 'Jun 08, 2024' },
  { id: 'TEST-000127', title: 'TNPSC VAO Full Test 01', category: 'TNPSC VAO', questions: 150, duration: '2h 30m', attempts: '12,657', status: 'Published', date: 'Jun 07, 2024' },
  { id: 'TEST-000128', title: 'Current Affairs - May 2024', category: 'Current Affairs', questions: 100, duration: '1h 30m', attempts: '22,145', status: 'Published', date: 'Jun 05, 2024' },
  { id: 'TEST-000129', title: 'General Studies Mock Test', category: 'General Studies', questions: 120, duration: '2h 00m', attempts: '-', status: 'Draft', date: 'Jun 10, 2024' },
  { id: 'TEST-000130', title: 'Polity Practice Test 02', category: 'Polity', questions: 80, duration: '1h 30m', attempts: '-', status: 'Draft', date: 'Jun 09, 2024' },
  { id: 'TEST-000131', title: 'Science Quiz Test 01', category: 'Science', questions: 60, duration: '1h 00m', attempts: '8,421', status: 'Published', date: 'Jun 04, 2024' },
  { id: 'TEST-000132', title: 'History - Ancient India', category: 'History', questions: 70, duration: '1h 15m', attempts: '6,214', status: 'Published', date: 'Jun 03, 2024' },
  { id: 'TEST-000133', title: 'Geography Mock Test 01', category: 'Geography', questions: 100, duration: '1h 45m', attempts: '5,214', status: 'Archived', date: 'May 28, 2024' },
];

import { useAdminExams } from '@/features/admin/exams/useAdminExams';

export function AdminTestsList({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const [activeTabLocal, setActiveTabLocal] = useState('All Tests');
  const { exams, isLoading, error } = useAdminExams();
  const [selectedTest, setSelectedTest] = useState<any>(null);

  React.useEffect(() => {
    if (exams && exams.length > 0 && !selectedTest) {
      setSelectedTest(exams[0]);
    }
  }, [exams, selectedTest]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]">
      <AdminHeader title="All Tests" breadcrumbs={['Dashboard', 'Tests']} />

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar relative flex gap-6">
        <div className={`flex-1 transition-all ${selectedTest ? 'w-2/3' : 'w-full'}`}>
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">All Tests</h2>
              <p className="text-gray-500">Create, manage and organize all tests.</p>
            </div>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                <Upload className="w-4 h-4" />
                Import Test
              </button>
              <button 
                onClick={() => setActiveTab('create-test')}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-sm font-medium text-white hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create New Test
              </button>
            </div>
          </div>


          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <StatCard title="Total Tests" value="12,842" trend="+16.8%" trendUp={true} icon={<FileText className="text-purple-600" />} color="bg-purple-50" />
            <StatCard title="Published Tests" value="11,285" trend="+14.3%" trendUp={true} icon={<CheckCircle2 className="text-green-600" />} color="bg-green-50" />
            <StatCard title="Draft Tests" value="1,234" trend="↓ 4.2%" trendUp={false} icon={<Edit3 className="text-orange-600" />} color="bg-orange-50" />
            <StatCard title="Total Attempts" value="1.25M" trend="+18.7%" trendUp={true} icon={<Users className="text-blue-600" />} color="bg-blue-50" />
          </div>

          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
            {/* Toolbar */}
            <div className="border-b border-gray-200 px-6 py-4">
              <div className="flex items-center gap-6 border-b border-gray-200 mb-4">
                {['All Tests', 'Published', 'Draft', 'Archived'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTabLocal(tab)}
                    className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTabLocal === tab
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg bg-white text-sm text-gray-700 cursor-pointer">
                    All Categories <ChevronDown className="w-4 h-4 text-gray-400" />
                  </div>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search tests..."
                      className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-blue-600 hover:bg-gray-50 transition-colors bg-white">
                    <Filter className="w-4 h-4" />
                    Filters
                  </button>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    Sort by: <span className="font-medium text-gray-900 cursor-pointer">Latest <ChevronDown className="w-4 h-4 inline" /></span>
                  </div>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 uppercase bg-gray-50/50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 w-12"><input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" /></th>
                    <th className="px-6 py-4 font-medium">Test Title</th>
                    <th className="px-6 py-4 font-medium">Category</th>
                    <th className="px-6 py-4 font-medium text-center">Questions</th>
                    <th className="px-6 py-4 font-medium text-center">Duration</th>
                    <th className="px-6 py-4 font-medium text-center">Attempts</th>
                    <th className="px-6 py-4 font-medium text-center">Status</th>
                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {isLoading ? (
                    <tr><td colSpan={8} className="text-center py-8">Loading tests...</td></tr>
                  ) : exams.length === 0 ? (
                    <tr><td colSpan={8} className="text-center py-8">No tests found.</td></tr>
                  ) : (
                    exams.map(test => (
                      <tr
                        key={test.id}
                        onClick={() => setSelectedTest(test)}
                        className={`transition-colors cursor-pointer group ${selectedTest?.id === test.id ? 'bg-blue-50/50' : 'hover:bg-gray-50/50'}`}
                      >
                        <td className="px-6 py-4" onClick={e => e.stopPropagation()}>
                          <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${!test.isActive ? 'bg-orange-50 text-orange-500' : 'bg-purple-50 text-purple-500'}`}>
                              <FileText className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{test.nameEn}</p>
                              <p className="text-xs text-gray-500">{!test.isActive ? 'Draft saved on' : 'Published on'} {new Date(test.createdAt).toLocaleDateString()}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-600">Exam Category</td>
                        <td className="px-6 py-4 text-center text-gray-600">N/A</td>
                        <td className="px-6 py-4 text-center text-gray-600">N/A</td>
                        <td className="px-6 py-4 text-center text-gray-900 font-medium">N/A</td>
                        <td className="px-6 py-4 text-center">
                          <StatusBadge status={test.isActive ? 'Published' : 'Draft'} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2" onClick={e => e.stopPropagation()}>
                            <button className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"><Eye className="w-4 h-4" /></button>
                            <button className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"><Edit className="w-4 h-4" /></button>
                            <button className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"><MoreVertical className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-white">
              <span className="text-sm text-gray-500">Showing 1 to 10 of 12,842 tests</span>
              <div className="flex items-center gap-2">
                <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded hover:bg-gray-50 text-gray-500">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button className="w-8 h-8 flex items-center justify-center border border-blue-600 bg-blue-50 rounded text-blue-600 font-medium text-sm">1</button>
                <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded hover:bg-gray-50 text-gray-700 font-medium text-sm">2</button>
                <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded hover:bg-gray-50 text-gray-700 font-medium text-sm">3</button>
                <span className="px-1 text-gray-400">...</span>
                <button className="h-8 px-3 flex items-center justify-center border border-gray-200 rounded hover:bg-gray-50 text-gray-700 font-medium text-sm">1285</button>
                <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded hover:bg-gray-50 text-gray-500">
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="ml-4 flex items-center gap-2 border border-gray-200 rounded px-3 py-1.5 cursor-pointer hover:bg-gray-50">
                  <span className="text-sm text-gray-700 font-medium">10 / page</span>
                  <ChevronDown className="w-4 h-4 text-gray-500" />
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Side Drawer */}
        {selectedTest && (
          <div className="w-1/3 min-w-[350px] bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col h-[calc(100vh-140px)] sticky top-0 overflow-y-auto custom-scrollbar">
            <div className="p-6 border-b border-gray-100 flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 pr-8">{selectedTest.nameEn}</h3>
                <div className="flex items-center gap-3">
                  <StatusBadge status={selectedTest.isActive ? 'Published' : 'Draft'} />
                  <span className="text-xs text-gray-500 font-medium">ID: {selectedTest.id}</span>
                </div>
              </div>
              <button className="p-1 text-gray-400 hover:text-gray-900 rounded bg-gray-50 hover:bg-gray-100" onClick={() => setSelectedTest(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex border-b border-gray-200 px-6">
              {['Overview', 'Questions', 'Analytics', 'Settings'].map(tab => (
                <button
                  key={tab}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${tab === 'Overview'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="p-6 flex-1 flex flex-col gap-6">
              <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                <h4 className="text-sm font-bold text-gray-900 mb-4">Test Information</h4>
                <div className="space-y-4">
                  <InfoRow label="Category" value="Exam Category" />
                  <div className="flex justify-between items-start gap-4">
                    <span className="text-sm text-gray-500 min-w-[100px]">Description</span>
                    <span className="text-sm text-gray-900 text-right">{selectedTest.descriptionEn || 'No description available.'}</span>
                  </div>
                  <InfoRow label="Total Questions" value="N/A" />
                  <InfoRow label="Total Marks" value="N/A" />
                  <InfoRow label="Duration" value="N/A" />
                  <InfoRow label="Negative Marking" value="N/A" />
                  <InfoRow label="Language" value="English, Tamil" />
                  <InfoRow label="Published On" value={`${new Date(selectedTest.createdAt).toLocaleDateString()} at 10:30 AM`} />
                  <div className="flex justify-between items-center py-2 border-t border-gray-200 mt-2">
                    <span className="text-sm text-gray-500">Created By</span>
                    <div className="flex items-center gap-2">
                      <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" className="w-6 h-6 rounded-full bg-gray-200" alt="Admin" />
                      <span className="text-sm font-medium text-gray-900">Admin</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                <h4 className="text-sm font-bold text-gray-900 mb-4">Performance Summary</h4>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-white p-4 rounded-lg border border-gray-100 flex items-center gap-3">
                    <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Users className="w-5 h-5" /></div>
                    <div>
                      <p className="text-lg font-bold text-gray-900">{selectedTest.attempts}</p>
                      <p className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Total Attempts</p>
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-lg border border-gray-100 flex items-center gap-3">
                    <div className="p-2 bg-green-50 text-green-600 rounded-lg"><BarChart2 className="w-5 h-5" /></div>
                    <div>
                      <p className="text-lg font-bold text-gray-900">72.4%</p>
                      <p className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Average Score</p>
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-lg border border-gray-100 flex items-center gap-3">
                    <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><Clock className="w-5 h-5" /></div>
                    <div>
                      <p className="text-lg font-bold text-gray-900">18m 45s</p>
                      <p className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Average Time</p>
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-lg border border-gray-100 flex items-center gap-3">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><UserCheck className="w-5 h-5" /></div>
                    <div>
                      <p className="text-lg font-bold text-gray-900">8,923</p>
                      <p className="text-[10px] font-medium text-gray-500 uppercase tracking-wide">Unique Users</p>
                    </div>
                  </div>
                </div>
                <button className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors">
                  <BarChart2 className="w-4 h-4" />
                  View Detailed Analytics
                </button>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

function StatCard({ title, value, trend, trendUp, icon, color }: any) {
  return (
    <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
      <div className={`p-4 rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <h4 className="text-sm font-medium text-gray-500 mb-1">{title}</h4>
        <div className="flex items-end gap-2">
          <span className="text-2xl font-bold text-gray-900">{value}</span>
          <span className={`text-xs font-medium mb-1 ${trendUp ? 'text-green-600' : 'text-red-600'}`}>{trend}</span>
        </div>
        <p className="text-xs text-gray-400 mt-0.5">vs last 30 days</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'Draft') return <span className="inline-flex px-2.5 py-1 rounded text-xs font-medium bg-orange-50 text-orange-600">Draft</span>;
  if (status === 'Archived') return <span className="inline-flex px-2.5 py-1 rounded text-xs font-medium bg-gray-100 text-gray-600">Archived</span>;
  return <span className="inline-flex px-2.5 py-1 rounded text-xs font-medium bg-green-50 text-green-600">Published</span>;
}

function InfoRow({ label, value }: { label: string, value: string | number }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-200/60 last:border-0 last:pb-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900">{value}</span>
    </div>
  );
}
