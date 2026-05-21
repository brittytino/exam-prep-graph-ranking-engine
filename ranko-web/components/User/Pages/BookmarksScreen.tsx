'use client';

import React, { useState } from 'react';
import { 
  Bookmark, Search, Filter, ChevronDown, List, Plus,
  LayoutGrid, FolderPlus, ChevronRight, MoreVertical,
  FileText, Play, BookOpen, Clock, HelpCircle, ArrowRight
} from 'lucide-react';

const bookmarkList = [
  { 
    title: 'இந்தியாவின் முதல் கவர்னர் ஜெனரல் யார்?', 
    sub: 'TNPSC Group 4 – Full Length Test 01',
    type: 'Question',
    typeColor: 'text-purple-600 bg-purple-50',
    date: '18 May 2024',
    tags: ['General Studies', 'History'],
    icon: <HelpCircle size={24} className="text-purple-600" />,
    iconBg: 'bg-purple-50'
  },
  { 
    title: 'Indian Polity – Fundamental Rights (Complete Notes)', 
    sub: 'PDF Document • 24 Pages',
    type: 'Material',
    typeColor: 'text-emerald-600 bg-emerald-50',
    date: '17 May 2024',
    tags: ['Indian Polity', 'Notes'],
    icon: <FileText size={24} className="text-emerald-600" />,
    iconBg: 'bg-emerald-50'
  },
  { 
    title: 'Types of Partnerships – Short Notes', 
    sub: 'Created on 16 May 2024',
    type: 'Note',
    typeColor: 'text-orange-600 bg-orange-50',
    date: '16 May 2024',
    tags: ['Economics'],
    icon: <BookOpen size={24} className="text-orange-600" />,
    iconBg: 'bg-orange-50'
  },
  { 
    title: 'TNPSC Group 4 – Topic Test 05 (Indian Economy)', 
    sub: 'Score: 18/25 (72%) • Attempted on 15 May 2024',
    type: 'Test',
    typeColor: 'text-blue-600 bg-blue-50',
    date: '15 May 2024',
    tags: ['Indian Economy'],
    icon: <List size={24} className="text-blue-600" />,
    iconBg: 'bg-blue-50'
  },
  { 
    title: 'Budget 2024 – Important Highlights', 
    sub: 'YouTube Video • 12:45 min',
    type: 'Video',
    typeColor: 'text-rose-600 bg-rose-50',
    date: '14 May 2024',
    tags: ['Current Affairs'],
    icon: <Play size={24} className="text-rose-600" />,
    iconBg: 'bg-rose-50'
  },
  { 
    title: 'பஞ்சபட்சி முறை எந்த நூலில் காணப்படுகிறது?', 
    sub: 'TNPSC Group 2 – Previous Year Paper',
    type: 'Question',
    typeColor: 'text-purple-600 bg-purple-50',
    date: '13 May 2024',
    tags: ['Tamil', 'Culture'],
    icon: <HelpCircle size={24} className="text-purple-600" />,
    iconBg: 'bg-purple-50'
  },
];

export function BookmarksScreen() {
  const [activeTab, setActiveTab] = useState(0);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [activeFolder, setActiveFolder] = useState(0);

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      
      {/* Main Content */}
      <div className="flex-1 space-y-6">
        
        {/* Top Header Filter Row */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100">
           <div className="flex gap-8 overflow-x-auto no-scrollbar pb-px">
              {['All Bookmarks', 'Questions', 'Notes', 'Materials', 'Tests', 'Videos'].map((tab, i) => (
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
           <div className="flex items-center gap-4 mb-2">
              <div className="flex items-center gap-2">
                 <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Sort by:</span>
                 <button className="flex items-center gap-2 text-xs font-bold text-gray-700 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
                    Recent <ChevronDown size={14} />
                 </button>
              </div>
              <div className="h-8 w-px bg-gray-100"></div>
              <div className="flex p-1 bg-gray-50 rounded-lg">
                 <button className="p-1.5 rounded-md bg-white shadow-sm text-blue-600"><List size={16} /></button>
                 <button className="p-1.5 rounded-md text-gray-400 hover:text-gray-600"><LayoutGrid size={16} /></button>
              </div>
           </div>
        </div>

        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">24 Bookmarks</p>

        {/* Bookmarks List */}
        <div className="space-y-4">
          {bookmarkList.map((item, i) => (
            <div key={i} className="bg-white border border-gray-100 rounded-2xl p-5 flex gap-6 hover:shadow-md transition-shadow group cursor-pointer relative overflow-hidden">
              <div className={`w-14 h-14 rounded-2xl ${item.iconBg} flex items-center justify-center shrink-0`}>
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-2">
                   <div className="space-y-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${item.typeColor}`}>{item.type}</span>
                      <h4 className="font-bold text-[#0F172A] text-lg leading-tight group-hover:text-blue-600 transition-colors truncate">{item.title}</h4>
                   </div>
                   <div className="flex flex-col items-end gap-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase">{item.date}</span>
                      <div className="relative">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(openMenuId === i ? null : i);
                          }}
                          className="p-1 text-gray-300 hover:text-gray-600"
                        >
                          <MoreVertical size={18} />
                        </button>
                        {openMenuId === i && (
                          <div className="absolute right-0 mt-2 w-36 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-20">
                            <button onClick={(e) => { e.stopPropagation(); alert('Shared!'); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Share</button>
                            <button onClick={(e) => { e.stopPropagation(); alert('Moved to folder!'); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Move to Folder</button>
                            <button onClick={(e) => { e.stopPropagation(); alert('Removed!'); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50">Remove</button>
                          </div>
                        )}
                      </div>
                   </div>
                </div>
                <p className="text-[#64748B] text-xs font-medium mb-4">{item.sub}</p>
                <div className="flex gap-2">
                   {item.tags.map(tag => (
                     <span key={tag} className="px-3 py-1 rounded-full bg-gray-50 text-[10px] font-bold text-gray-500 uppercase tracking-widest">{tag}</span>
                   ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sidebar Content */}
      <div className="w-full lg:w-[320px] space-y-6">
        
        {/* Bookmark Folders */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
           <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-[#0F172A] text-[17px]">Bookmark Folders</h3>
              <button className="text-blue-600 text-xs font-bold flex items-center gap-1.5 hover:underline">
                 <Plus size={14} /> New Folder
              </button>
           </div>
           
           <div className="space-y-2 mb-6">
              {[
                { name: 'All Bookmarks', count: 24 },
                { name: 'Important Questions', count: 12 },
                { name: 'Short Notes', count: 5 },
                { name: 'Current Affairs', count: 3 },
                { name: 'Revision', count: 4 },
              ].map((f, i) => {
                const isActive = activeFolder === i;
                return (
                <button key={i} onClick={() => setActiveFolder(i)} className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-gray-50/50 text-[#0F172A] hover:bg-gray-50'}`}>
                   <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-white' : i % 2 === 0 ? 'bg-orange-400' : 'bg-emerald-400'}`}></div>
                      <span className="text-xs font-bold">{f.name}</span>
                   </div>
                   <span className={`text-[10px] font-black ${isActive ? 'text-blue-100' : 'text-gray-400'}`}>{f.count.toString().padStart(2, '0')}</span>
                </button>
              )})}
           </div>
           
           <button className="w-full py-3 text-blue-600 text-xs font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all border-t border-gray-50 pt-4 mt-4">
              View All Folders <ArrowRight size={14} />
           </button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4">
           {[
             { label: 'Total Bookmarks', value: '24', icon: <Bookmark size={14} />, color: 'text-blue-600', bg: 'bg-blue-50' },
             { label: 'Questions', value: '10', icon: <HelpCircle size={14} />, color: 'text-purple-600', bg: 'bg-purple-50' },
             { label: 'Materials', value: '8', icon: <FileText size={14} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
             { label: 'Notes', value: '4', icon: <BookOpen size={14} />, color: 'text-orange-600', bg: 'bg-orange-50' },
           ].map((s, i) => (
             <div key={i} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                <div className={`w-8 h-8 rounded-lg ${s.bg} ${s.color} flex items-center justify-center mb-4`}>
                   {s.icon}
                </div>
                <p className="text-2xl font-black text-[#0F172A]">{s.value}</p>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{s.label}</p>
             </div>
           ))}
        </div>

        {/* Recent Bookmarks */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
           <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-[#0F172A] text-[17px]">Recent Bookmarks</h3>
              <button className="text-blue-600 text-xs font-bold hover:underline">View All</button>
           </div>
           
           <div className="space-y-5 mb-6">
              {bookmarkList.slice(0, 5).map((item, i) => (
                 <div key={i} className="flex gap-4 group cursor-pointer">
                    <div className={`w-8 h-8 rounded-lg ${item.iconBg} ${item.typeColor.replace('bg-', 'bg-opacity-0 ')} flex items-center justify-center shrink-0`}>
                  {React.cloneElement(item.icon as any, { size: 16 })} 
                    </div>
                    <div className="flex-1 min-w-0">
                       <h4 className="text-[11px] font-bold text-[#0F172A] truncate group-hover:text-blue-600 transition-colors">{item.title}</h4>
                       <span className="text-[9px] font-bold text-gray-300 uppercase">{item.date}</span>
                    </div>
                 </div>
              ))}
           </div>
           
           <button className="w-full py-3 rounded-xl border border-gray-100 text-blue-600 text-xs font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all">
              View All Bookmarks <ArrowRight size={14} />
           </button>
        </div>

      </div>
    </div>
  );
}
