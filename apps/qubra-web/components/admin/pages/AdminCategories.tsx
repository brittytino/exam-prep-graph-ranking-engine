"use client";

import React, { useState } from 'react';
import {
  Bookmark, Folder, Layers, Search, Filter, PlayCircle, FileText,
  ChevronDown, MoreVertical, ChevronLeft, ChevronRight, Plus
} from 'lucide-react';

const categoriesList = [
  { id: 1, name: 'TNPSC Group 4', parent: 'TNPSC', courses: 12, tests: 45, status: 'Active', created: 'Jan 15, 2024' },
  { id: 2, name: 'Data Science', parent: 'Technology', courses: 8, tests: 20, status: 'Active', created: 'Feb 10, 2024' },
  { id: 3, name: 'SSC CGL', parent: 'SSC', courses: 15, tests: 60, status: 'Active', created: 'Mar 05, 2024' },
  { id: 4, name: 'Web Development', parent: 'Technology', courses: 24, tests: 35, status: 'Active', created: 'Mar 12, 2024' },
  { id: 5, name: 'UPSC Prelims', parent: 'UPSC', courses: 5, tests: 12, status: 'Inactive', created: 'Apr 01, 2024' },
];

export function AdminCategories() {
  const [activeTab, setActiveTab] = useState('All Categories');

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]">

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Categories</h2>
            <p className="text-gray-500">Organize your platform's content structure.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              Export
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-sm font-medium text-white hover:bg-blue-700 transition-colors">
              <Plus className="w-4 h-4" />
              Add Category
            </button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Categories" value="48" trend="+2.4%" trendUp={true} icon={<Bookmark className="text-purple-600" />} color="bg-purple-50" />
          <StatCard title="Active Categories" value="42" trend="+5.1%" trendUp={true} icon={<Layers className="text-green-600" />} color="bg-green-50" />
          <StatCard title="Total Subcategories" value="156" trend="+8.2%" trendUp={true} icon={<Folder className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="Most Popular" value="TNPSC" trend="~" trendUp={true} icon={<Search className="text-orange-600" />} color="bg-orange-50" />
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
          {/* Toolbar */}
          <div className="border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-6 border-b border-gray-200 w-full md:w-auto">
                {['All Categories', 'Active', 'Inactive'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="hidden md:flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search categories..."
                    className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-blue-600 hover:bg-gray-50 transition-colors bg-white">
                  <Filter className="w-4 h-4" />
                  Filters
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 px-3 py-1.5 border border-gray-200 rounded text-sm font-medium text-gray-700 hover:bg-gray-50">
                Bulk Actions
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 uppercase bg-gray-50/50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 w-12"><input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" /></th>
                  <th className="px-6 py-4 font-medium">Category Name</th>
                  <th className="px-6 py-4 font-medium">Parent Category</th>
                  <th className="px-6 py-4 font-medium text-center">Courses</th>
                  <th className="px-6 py-4 font-medium text-center">Tests</th>
                  <th className="px-6 py-4 font-medium">Created On</th>
                  <th className="px-6 py-4 font-medium text-center">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {categoriesList.map(category => (
                  <tr key={category.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4"><input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" /></td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                          <Bookmark className="w-4 h-4" />
                        </div>
                        <span className="font-medium text-gray-900">{category.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                        {category.parent}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1.5 text-gray-600">
                        <PlayCircle className="w-4 h-4 text-blue-500" /> {category.courses}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1.5 text-gray-600">
                        <FileText className="w-4 h-4 text-purple-500" /> {category.tests}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{category.created}</td>
                    <td className="px-6 py-4 text-center">
                      <StatusBadge status={category.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-gray-400 hover:text-gray-900">
                        <MoreVertical className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-white">
            <span className="text-sm text-gray-500">Showing 1 to 5 of 48 categories</span>
            <div className="flex items-center gap-2">
              <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded hover:bg-gray-50 text-gray-500">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button className="w-8 h-8 flex items-center justify-center border border-blue-600 bg-blue-50 rounded text-blue-600 font-medium text-sm">1</button>
              <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded hover:bg-gray-50 text-gray-500">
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
    <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
      <div className={`p-4 rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <h4 className="text-sm font-medium text-gray-500 mb-1">{title}</h4>
        <div className="flex items-end gap-2">
          <span className="text-2xl font-bold text-gray-900">{value}</span>
          <span className={`text-xs font-medium mb-1 ${trendUp ? 'text-green-600' : 'text-gray-400'}`}>{trend}</span>
        </div>
        <p className="text-xs text-gray-400 mt-0.5">vs last 30 days</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'Active') return <span className="inline-flex px-2.5 py-1 rounded text-xs font-medium bg-green-50 text-green-600">{status}</span>;
  return <span className="inline-flex px-2.5 py-1 rounded text-xs font-medium bg-gray-100 text-gray-600">{status}</span>;
}
