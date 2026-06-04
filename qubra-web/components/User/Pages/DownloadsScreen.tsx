'use client';

import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Download, ChevronDown, 
  FileText, Play, List, BookOpen, 
  ChevronLeft, ChevronRight, MoreVertical,
  ExternalLink, PlayCircle, Loader2, AlertCircle
} from 'lucide-react';

const TABS = ['All Downloads', 'PDFs', 'Videos', 'Tests', 'Notes'] as const;

const kindMap: Record<string, { type: string; typeColor: string; iconBg: string; icon: React.ReactNode }> = {
  pdf: { type: 'PDF', typeColor: 'text-red-600 bg-red-50', iconBg: 'bg-red-50', icon: <FileText size={20} className="text-red-500" /> },
  video: { type: 'VIDEO', typeColor: 'text-purple-600 bg-purple-50', iconBg: 'bg-purple-50', icon: <Play size={20} className="text-purple-500" /> },
  audio: { type: 'AUDIO', typeColor: 'text-blue-600 bg-blue-50', iconBg: 'bg-blue-50', icon: <PlayCircle size={20} className="text-blue-500" /> },
  note: { type: 'NOTE', typeColor: 'text-orange-600 bg-orange-50', iconBg: 'bg-orange-50', icon: <BookOpen size={20} className="text-orange-500" /> },
  mock: { type: 'TEST', typeColor: 'text-emerald-600 bg-emerald-50', iconBg: 'bg-emerald-50', icon: <List size={20} className="text-emerald-500" /> },
};

const tabKindFilter: (string | undefined)[] = [undefined, 'pdf', 'video', 'mock', 'note'];

async function fetchDownloads(kind?: string, page = 1) {
  const params = new URLSearchParams({ page: String(page), limit: '10' });
  if (kind) params.set('kind', kind);
  const res = await fetch(`/api/learning/downloads?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch downloads');
  return res.json();
}

export function DownloadsScreen() {
  const [activeTab, setActiveTab] = useState(0);
  const [page, setPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const kind = tabKindFilter[activeTab];

  const { data, isLoading, isError } = useQuery({
    queryKey: ['downloads', kind, page],
    queryFn: () => fetchDownloads(kind, page),
    staleTime: 60_000,
  });

  const downloadList: any[] = data?.data?.data ?? [];
  const total: number = data?.data?.total ?? 0;
  const totalPages = data?.data?.totalPages ?? 1;

  const handleOpen = async (item: any) => {
    try {
      const res = await fetch(`/api/learning/materials/${item.id}/signed-url`);
      if (!res.ok) throw new Error('Failed to get signed URL');
      const result = await res.json();
      const url = result?.data?.signedUrl || result?.signedUrl;
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      console.warn('Failed to open download', err);
    }
  };

  const formatDate = (val: string) =>
    new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(val));

  return (
    <div className="space-y-6">
      
      {/* Top Filter Row */}
      <div className="flex justify-between items-center border-b border-gray-100">
         <div className="flex gap-8 overflow-x-auto no-scrollbar">
            {TABS.map((tab, i) => (
              <button 
                key={tab} 
                onClick={() => { setActiveTab(i); setPage(1); }}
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
               <h3 className="font-bold text-[#0F172A] text-[15px]">Download &amp; Learn Offline</h3>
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
                     <th className="px-6 py-4">Downloaded On</th>
                     <th className="px-6 py-4 text-center">Action</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-50">
                  {isLoading ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-16 text-center">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto" />
                      </td>
                    </tr>
                  ) : isError ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <AlertCircle className="w-8 h-8 text-red-400" />
                          <p className="text-sm font-bold text-gray-500">Failed to load downloads. Please try again.</p>
                        </div>
                      </td>
                    </tr>
                  ) : downloadList.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center">
                            <Download size={24} className="text-gray-300" />
                          </div>
                          <p className="font-bold text-gray-900">No downloads yet</p>
                          <p className="text-xs text-gray-500">Materials you access will appear here.</p>
                        </div>
                      </td>
                    </tr>
                  ) : downloadList.map((item: any) => {
                    const meta = kindMap[item.kind] ?? kindMap['pdf'];
                    const title = item.title_en || item.title_ta || 'Untitled Material';
                    const category = item.topic_name || item.exam_name || 'General';
                    const downloadedAt = item.downloaded_at ?? item.created_at;
                    return (
                      <tr key={item.id} className="group hover:bg-gray-50/50 transition-colors">
                         <td className="px-6 py-4">
                            <div className="flex items-center gap-4">
                               <div className={`w-10 h-10 rounded-xl ${meta.iconBg} flex items-center justify-center shrink-0`}>
                                  {meta.icon}
                               </div>
                               <div>
                                  <h4 className="text-[13px] font-bold text-[#0F172A] group-hover:text-blue-600 transition-colors line-clamp-1">{title}</h4>
                                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{category}</p>
                               </div>
                            </div>
                         </td>
                         <td className="px-6 py-4 text-center">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-black tracking-widest uppercase ${meta.typeColor}`}>{meta.type}</span>
                         </td>
                         <td className="px-6 py-4 text-[11px] font-bold text-gray-400">
                            {downloadedAt ? formatDate(downloadedAt) : '—'}
                         </td>
                         <td className="px-6 py-4">
                             <div className="flex items-center justify-center gap-3 relative">
                                <button 
                                  onClick={() => handleOpen(item)}
                                  className="text-gray-300 hover:text-blue-600 transition-colors"
                                  title="Open material"
                                >
                                  <ExternalLink size={18} />
                                </button>
                                <button 
                                  onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === item.id ? null : item.id); }}
                                  className="text-gray-300 hover:text-gray-600 transition-colors"
                                >
                                  <MoreVertical size={18} />
                                </button>
                                {openMenuId === item.id && (
                                   <div className="absolute right-0 top-6 mt-1 w-32 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-20">
                                      <button onClick={() => { handleOpen(item); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Open</button>
                                      <button onClick={async () => {
                                        try {
                                          const url = window.location.href;
                                          if (navigator.share) { await navigator.share({ title, url }); }
                                          else if (navigator.clipboard) { await navigator.clipboard.writeText(url); }
                                        } catch { }
                                        setOpenMenuId(null);
                                      }} className="w-full text-left px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Share</button>
                                   </div>
                                )}
                             </div>
                         </td>
                      </tr>
                    );
                  })}
               </tbody>
            </table>
         </div>
         
         {downloadList.length > 0 && (
           <div className="p-6 border-t border-gray-100 flex justify-between items-center">
              <p className="text-[11px] font-bold text-gray-400 uppercase">Showing {(page - 1) * 10 + 1}–{Math.min(page * 10, total)} of {total} downloads</p>
              <div className="flex gap-2">
                 <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg bg-gray-50 text-gray-400 hover:text-gray-600 disabled:opacity-40">
                   <ChevronLeft size={16} />
                 </button>
                 {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                   <button key={p} onClick={() => setPage(p)} className={`w-8 h-8 rounded-lg text-xs font-bold ${p === page ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}>{p}</button>
                 ))}
                 <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-1.5 rounded-lg bg-gray-50 text-gray-400 hover:text-gray-600 disabled:opacity-40">
                   <ChevronRight size={16} />
                 </button>
              </div>
           </div>
         )}
      </div>
    </div>
  );
}
