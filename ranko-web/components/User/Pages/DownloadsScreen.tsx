'use client';

import React, { useState } from 'react';
import { 
  Download, Search, Filter, ChevronDown, 
  FileText, Play, List, BookOpen, 
  ChevronLeft, ChevronRight, MoreVertical,
  ExternalLink, PlayCircle
} from 'lucide-react';

const downloadList = [
  { name: 'Indian Polity – Fundamental Rights (Complete Notes)', cat: 'Polity', type: 'PDF', typeColor: 'text-red-600 bg-red-50', size: '2.4 MB', date: '18 May 2024, 10:30 AM', icon: <FileText size={20} className="text-red-500" />, iconBg: 'bg-red-50' },
  { name: 'TNPSC Group 4 – Full Length Test 01', cat: 'Test', type: 'TEST', typeColor: 'text-emerald-600 bg-emerald-50', size: '1.1 MB', date: '18 May 2024, 10:15 AM', icon: <List size={20} className="text-emerald-500" />, iconBg: 'bg-emerald-50' },
  { name: 'Budget 2024 – Important Highlights', cat: 'Current Affairs', type: 'VIDEO', typeColor: 'text-purple-600 bg-purple-50', size: '125 MB', date: '17 May 2024, 6:20 PM', icon: <Play size={20} className="text-purple-500" />, iconBg: 'bg-purple-50' },
  { name: 'Indian Economy – Inflation (Short Notes)', cat: 'Economy', type: 'PDF', typeColor: 'text-red-600 bg-red-50', size: '1.7 MB', date: '17 May 2024, 5:45 PM', icon: <FileText size={20} className="text-red-500" />, iconBg: 'bg-red-50' },
  { name: 'History – Freedom Struggle (Quick Revision)', cat: 'History', type: 'PDF', typeColor: 'text-red-600 bg-red-50', size: '3.2 MB', date: '16 May 2024, 9:10 PM', icon: <FileText size={20} className="text-red-500" />, iconBg: 'bg-red-50' },
  { name: 'TNPSC Group 2 – Previous Year Paper (2023)', cat: 'Test', type: 'TEST', typeColor: 'text-emerald-600 bg-emerald-50', size: '2.6 MB', date: '16 May 2024, 4:30 PM', icon: <List size={20} className="text-emerald-500" />, iconBg: 'bg-emerald-50' },
];

export function DownloadsScreen() {
  const [activeTab, setActiveTab] = useState(0);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  return (
    <div className="space-y-6">
      
      {/* Top Filter Row */}
      <div className="flex justify-between items-center border-b border-gray-100">
         <div className="flex gap-8 overflow-x-auto no-scrollbar">
            {['All Downloads', 'PDFs', 'Videos', 'Tests', 'Notes'].map((tab, i) => (
              <button 
                key={tab} 
                onClick={() => setActiveTab(i)}
                className={`py-4 text-sm font-bold relative whitespace-nowrap ${activeTab === i ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600 transition-colors'}`}
              >
                {tab}
                {activeTab === i && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full"></div>}
              </button>
            ))}
         </div>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100 flex justify-between items-center">
         <div className="flex items-center gap-6">
            <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
               <Download size={24} />
            </div>
            <div>
               <h3 className="font-bold text-[#0F172A] text-[15px]">Download & Learn Offline</h3>
               <p className="text-gray-500 text-xs font-medium">Access important study materials, tests and videos even without an internet connection.</p>
            </div>
         </div>
         <button className="flex items-center gap-2 text-blue-600 bg-white border border-blue-100 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-blue-50 transition-all shadow-sm">
            <PlayCircle size={16} /> How it works
         </button>
      </div>

      {/* Downloads List Table */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
         <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-bold text-[#0F172A] text-lg">Recent Downloads</h3>
            <div className="flex items-center gap-2">
               <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Sort by:</span>
               <button className="flex items-center gap-2 text-xs font-bold text-gray-700 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                  Recent <ChevronDown size={14} />
               </button>
            </div>
         </div>
         
         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead className="bg-gray-50/50 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">
                  <tr>
                     <th className="px-6 py-4">File Name</th>
                     <th className="px-6 py-4 text-center">Type</th>
                     <th className="px-6 py-4 text-center">Size</th>
                     <th className="px-6 py-4">Downloaded On</th>
                     <th className="px-6 py-4 text-center">Action</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-50">
                  {downloadList.map((item, i) => (
                    <tr key={i} className="group hover:bg-gray-50/50 transition-colors">
                       <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                             <div className={`w-10 h-10 rounded-xl ${item.iconBg} flex items-center justify-center shrink-0`}>
                                {item.icon}
                             </div>
                             <div>
                                <h4 className="text-[13px] font-bold text-[#0F172A] group-hover:text-blue-600 transition-colors">{item.name}</h4>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{item.cat}</p>
                             </div>
                          </div>
                       </td>
                       <td className="px-6 py-4 text-center">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black tracking-widest uppercase ${item.typeColor}`}>{item.type}</span>
                       </td>
                       <td className="px-6 py-4 text-center text-[11px] font-bold text-[#0F172A]">{item.size}</td>
                       <td className="px-6 py-4 text-[11px] font-bold text-gray-400">{item.date}</td>
                       <td className="px-6 py-4">
                           <div className="flex items-center justify-center gap-3 relative">
                              <button className="text-gray-300 hover:text-blue-600 transition-colors"><ExternalLink size={18} /></button>
                              <button 
                                onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === i ? null : i); }}
                                className="text-gray-300 hover:text-gray-600 transition-colors"
                              >
                                <MoreVertical size={18} />
                              </button>
                                             {openMenuId === i && (
                                                <div className="absolute right-0 top-6 mt-1 w-32 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-20">
                                                   <button onClick={() => { console.warn('Open download not implemented'); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Open</button>
                                                   <button onClick={async () => { try { const url = `${window.location.origin}/user/downloads?file=${encodeURIComponent(item.name)}`; if (navigator.share) { await navigator.share({ title: item.name, url }); } else if (navigator.clipboard) { await navigator.clipboard.writeText(url); } } catch (err) { console.warn('Share failed', err); } finally { setOpenMenuId(null); } }} className="w-full text-left px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Share</button>
                                                   <button onClick={() => { console.warn('Delete download not implemented'); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50">Delete</button>
                                                </div>
                                             )}
                           </div>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
         
         <div className="p-6 border-t border-gray-100 flex justify-between items-center">
            <p className="text-[11px] font-bold text-gray-400 uppercase">Showing 1 to 6 of 18 downloads</p>
            <div className="flex gap-2">
               <button className="p-1.5 rounded-lg bg-gray-50 text-gray-400 hover:text-gray-600"><ChevronLeft size={16} /></button>
               <button className="w-8 h-8 rounded-lg bg-blue-600 text-white text-xs font-bold shadow-md shadow-blue-500/20">1</button>
               <button className="w-8 h-8 rounded-lg bg-gray-50 text-gray-500 text-xs font-bold hover:bg-gray-100">2</button>
               <button className="w-8 h-8 rounded-lg bg-gray-50 text-gray-500 text-xs font-bold hover:bg-gray-100">3</button>
               <button className="p-1.5 rounded-lg bg-gray-50 text-gray-400 hover:text-gray-600"><ChevronRight size={16} /></button>
            </div>
         </div>
      </div>
    </div>
  );
}
