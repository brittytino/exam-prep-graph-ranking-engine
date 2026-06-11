'use client';

import React, { useState, useMemo } from 'react';
import {
  BookOpen, CheckCircle2, XCircle, Clock, Search, Filter, Users,
  ChevronDown, MoreVertical, ChevronLeft, ChevronRight, Plus,
  FileBox, X
} from 'lucide-react';

import { useAdminMaterials } from '@/features/admin/materials/useAdminMaterials';

export function AdminCourses() {
  const [activeTab, setActiveTab] = useState('All Courses');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { materials, isLoading, error } = useAdminMaterials();

  const filteredCourses = useMemo(() => {
    return (materials || []).filter((material: any) => {
      // Map API status to the UI tabs logic (e.g. 'published' -> 'Published')
      const mappedStatus = material.status === 'published' ? 'Published' : 
                           material.status === 'draft' ? 'Draft' : 
                           material.status === 'archived' ? 'Archived' : material.status;
      
      const matchesTab = activeTab === 'All Courses' || mappedStatus === activeTab;
      const matchesSearch = material.title_ta.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            (material.title_en || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [materials, activeTab, searchQuery]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]">

      {/* Add Course Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-100 overflow-hidden animate-in zoom-in-95">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
              <h3 className="font-bold text-lg text-gray-900">Create New Course</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-1.5">Course Title</label>
                <input type="text" placeholder="e.g. Advanced JavaScript" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-1.5">Category</label>
                <select className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none">
                  <option>Programming</option>
                  <option>Design</option>
                  <option>Marketing</option>
                </select>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
              <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-200 transition-colors">Cancel</button>
              <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200 transition-all">Create Course</button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1">Courses</h2>
            <p className="text-gray-500 font-medium">Manage all courses and educational content.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm">
              Export CSV
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 rounded-xl text-sm font-bold text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
            >
              <Plus className="w-4 h-4" />
              Add New Course
            </button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Courses" value="124" trend="+5.2%" trendUp={true} icon={<BookOpen className="text-purple-600" />} color="bg-purple-50" />
          <StatCard title="Published" value="98" trend="+12.3%" trendUp={true} icon={<CheckCircle2 className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Drafts" value="12" trend="-2.1%" trendUp={false} icon={<Clock className="text-orange-600" />} color="bg-orange-50" />
          <StatCard title="Total Enrollments" value="45.2k" trend="+18.4%" trendUp={true} icon={<Users className="text-blue-600" />} color="bg-blue-50" />
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden flex flex-col min-h-[500px]">
          {/* Toolbar */}
          <div className="border-b border-gray-100 px-6 py-4 bg-white shrink-0">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
              <div className="flex gap-6 border-b border-gray-100 w-full md:w-auto mt-2">
                {['All Courses', 'Published', 'Draft', 'Archived'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-3 text-sm font-bold border-b-2 transition-all ${activeTab === tab
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-400 hover:text-gray-700'
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="relative flex-1 md:flex-none">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search courses..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
                <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors bg-white shrink-0 shadow-sm">
                  <Filter className="w-4 h-4" />
                  Filters
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold uppercase tracking-widest text-gray-600 hover:bg-gray-50 transition-all">
                Bulk Actions
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-medium text-gray-400">0 courses selected</span>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto flex-1 bg-white">
            <table className="w-full text-sm text-left">
              <thead className="text-[11px] font-black text-gray-400 uppercase tracking-widest bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 w-12"><input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" /></th>
                  <th className="px-6 py-4">Course Title</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Instructor</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Enrolled</th>
                  <th className="px-6 py-4">Last Updated</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {isLoading ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="flex items-center justify-center py-20">
                         <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                      </div>
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="flex flex-col items-center justify-center py-20 text-center text-red-500">
                         <p>Error loading courses.</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredCourses.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-4 border border-gray-100">
                           <FileBox className="w-10 h-10 text-gray-300" />
                        </div>
                        <h4 className="text-gray-900 font-bold text-lg mb-1">No courses found</h4>
                        <p className="text-sm font-medium text-gray-400 max-w-sm">We couldn't find any courses matching your criteria. Try adjusting your filters.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredCourses.map((course: any) => (
                    <tr key={course.id} className="hover:bg-blue-50/30 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-100 group-hover:scale-105 transition-transform shrink-0">
                            <BookOpen size={18} className="text-blue-600" />
                          </div>
                          <div>
                            <p className="font-bold text-gray-900 group-hover:text-blue-700 transition-colors cursor-pointer line-clamp-1">{course.title_en || course.title_ta}</p>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">{course.kind}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${course.creator_id || course.id}`} className="w-6 h-6 rounded-full bg-gray-100" alt="Instructor" />
                          <span className="font-bold text-gray-600 text-xs">Instructor</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center font-bold text-gray-600 text-xs">
                        N/A
                      </td>
                      <td className="px-6 py-4 text-center font-black text-gray-900 text-xs">
                        ₹{(course.price_paise / 100).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <StatusBadge status={course.status === 'published' ? 'Published' : course.status === 'draft' ? 'Draft' : 'Archived'} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                          <MoreVertical size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50 shrink-0">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
              Showing {filteredCourses.length > 0 ? 1 : 0} to {filteredCourses.length} of {materials.length} courses
            </span>
            <div className="flex items-center gap-1.5">
              <button className="w-8 h-8 flex items-center justify-center bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-400 transition-colors shadow-sm">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button className="w-8 h-8 flex items-center justify-center border border-blue-600 bg-blue-600 rounded-lg text-white font-bold text-xs shadow-md shadow-blue-200">1</button>
              <button className="w-8 h-8 flex items-center justify-center bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600 font-bold text-xs transition-colors shadow-sm">2</button>
              <button className="w-8 h-8 flex items-center justify-center bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-400 transition-colors shadow-sm">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, trend, trendUp, icon, color }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className={`p-4 rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">{title}</h4>
        <div className="flex items-end gap-2">
          <span className="text-2xl font-black text-gray-900 leading-none">{value}</span>
          <span className={`text-[10px] font-bold uppercase tracking-widest mb-0.5 ${trendUp ? 'text-green-600' : 'text-red-600'}`}>{trend}</span>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'Published') return <span className="inline-flex px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest bg-green-100 text-green-700 border border-green-200/50">{status}</span>;
  if (status === 'Draft') return <span className="inline-flex px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest bg-orange-100 text-orange-700 border border-orange-200/50">{status}</span>;
  return <span className="inline-flex px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest bg-gray-100 text-gray-600 border border-gray-200/50">{status}</span>;
}
