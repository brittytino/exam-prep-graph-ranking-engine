"use client";

import React, { useState } from 'react';
import {
  FileText, Video, HardDrive, FileArchive, Search, Filter,
  ChevronDown, MoreVertical, ChevronLeft, ChevronRight, Upload, Download
} from 'lucide-react';

const materialsList = [
  { id: 1, name: 'General Science Notes Chapter 1.pdf', type: 'PDF', size: '2.4 MB', uploadedBy: 'Admin', date: 'Jun 12, 2024', status: 'Available' },
  { id: 2, name: 'Polity Intro Lecture.mp4', type: 'Video', size: '145 MB', uploadedBy: 'Karthik R.', date: 'Jun 11, 2024', status: 'Available' },
  { id: 3, name: 'Current Affairs May 2024.pdf', type: 'PDF', size: '1.8 MB', uploadedBy: 'Admin', date: 'Jun 10, 2024', status: 'Available' },
  { id: 4, name: 'Math Tricks Part 2.mp4', type: 'Video', size: '89 MB', uploadedBy: 'Sneha T.', date: 'Jun 08, 2024', status: 'Archived' },
  { id: 5, name: 'History Timeline.jpg', type: 'Image', size: '4.2 MB', uploadedBy: 'Admin', date: 'May 25, 2024', status: 'Available' },
];

export function AdminMaterials() {
  const [activeTab, setActiveTab] = useState('All Materials');

  return (
    <div className="flex-1 flex flex-col h-full bg-[#F8FAFC]">

      <main className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Materials</h2>
            <p className="text-gray-500">Manage documents, videos, and study resources.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg text-sm font-medium text-white hover:bg-blue-700 transition-colors">
              <Upload className="w-4 h-4" />
              Upload Material
            </button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Files" value="8,421" trend="+45" trendUp={true} icon={<FileArchive className="text-purple-600" />} color="bg-purple-50" />
          <StatCard title="PDF Documents" value="6,104" trend="+32" trendUp={true} icon={<FileText className="text-red-600" />} color="bg-red-50" />
          <StatCard title="Video Files" value="1,842" trend="+10" trendUp={true} icon={<Video className="text-blue-600" />} color="bg-blue-50" />
          <StatCard title="Storage Used" value="42.8 GB" trend="of 100GB" trendUp={true} icon={<HardDrive className="text-green-600" />} color="bg-green-50" />
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
          {/* Toolbar */}
          <div className="border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-6 border-b border-gray-200 w-full md:w-auto">
                {['All Materials', 'PDFs', 'Videos', 'Images'].map(tab => (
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
                    placeholder="Search files..."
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
                  <th className="px-6 py-4 font-medium">Material Name</th>
                  <th className="px-6 py-4 font-medium">Type</th>
                  <th className="px-6 py-4 font-medium">Size</th>
                  <th className="px-6 py-4 font-medium">Uploaded By</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium text-center">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {materialsList.map(material => (
                  <tr key={material.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4"><input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" /></td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          material.type === 'PDF' ? 'bg-red-50 text-red-500' : 
                          material.type === 'Video' ? 'bg-blue-50 text-blue-500' : 
                          'bg-green-50 text-green-500'
                        }`}>
                          {material.type === 'PDF' ? <FileText className="w-4 h-4" /> : 
                           material.type === 'Video' ? <Video className="w-4 h-4" /> : 
                           <FileArchive className="w-4 h-4" />}
                        </div>
                        <span className="font-medium text-gray-900">{material.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{material.type}</td>
                    <td className="px-6 py-4 text-gray-600 font-mono text-xs">{material.size}</td>
                    <td className="px-6 py-4 text-gray-600">{material.uploadedBy}</td>
                    <td className="px-6 py-4 text-gray-600">{material.date}</td>
                    <td className="px-6 py-4 text-center">
                      <StatusBadge status={material.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"><Download className="w-4 h-4" /></button>
                        <button className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"><MoreVertical className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-white">
            <span className="text-sm text-gray-500">Showing 1 to 5 of 8,421 files</span>
            <div className="flex items-center gap-2">
              <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded hover:bg-gray-50 text-gray-500">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button className="w-8 h-8 flex items-center justify-center border border-blue-600 bg-blue-50 rounded text-blue-600 font-medium text-sm">1</button>
              <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded hover:bg-gray-50 text-gray-700 font-medium text-sm">2</button>
              <span className="px-1 text-gray-400">...</span>
              <button className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded hover:bg-gray-50 text-gray-700 font-medium text-sm">843</button>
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
  if (status === 'Available') return <span className="inline-flex px-2.5 py-1 rounded text-xs font-medium bg-green-50 text-green-600">{status}</span>;
  return <span className="inline-flex px-2.5 py-1 rounded text-xs font-medium bg-gray-100 text-gray-600">{status}</span>;
}
