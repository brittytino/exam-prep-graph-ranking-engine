'use client';

import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  Bookmark, Search, Filter, ChevronDown, List, Plus,
  LayoutGrid, FolderPlus, ChevronRight, MoreVertical,
  FileText, Play, BookOpen, Clock, HelpCircle, ArrowRight
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { materialsApi } from '@/lib/api/materials';
import type { BookmarkedMaterial } from '@/lib/schemas/materials';

const bookmarkTabs = ['All Bookmarks', 'Questions', 'Notes', 'Materials', 'Tests', 'Videos'] as const;
const folderTabs = ['All Bookmarks', 'Important Questions', 'Short Notes', 'Current Affairs', 'Revision'] as const;

const kindMeta: Record<string, {
  type: string;
  typeColor: string;
  icon: typeof FileText;
  iconBg: string;
  subLabel: string;
}> = {
  pdf: {
    type: 'Material',
    typeColor: 'text-emerald-600 bg-emerald-50',
    icon: FileText,
    iconBg: 'bg-emerald-50',
    subLabel: 'PDF Document',
  },
  video: {
    type: 'Video',
    typeColor: 'text-rose-600 bg-rose-50',
    icon: Play,
    iconBg: 'bg-rose-50',
    subLabel: 'Video Lecture',
  },
  audio: {
    type: 'Audio',
    typeColor: 'text-sky-600 bg-sky-50',
    icon: Clock,
    iconBg: 'bg-sky-50',
    subLabel: 'Audio Lesson',
  },
  note: {
    type: 'Note',
    typeColor: 'text-orange-600 bg-orange-50',
    icon: BookOpen,
    iconBg: 'bg-orange-50',
    subLabel: 'Short Note',
  },
};

function formatBookmarkDate(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

function getBookmarkMeta(item: BookmarkedMaterial) {
  return kindMeta[item.kind] ?? {
    type: 'Material',
    typeColor: 'text-blue-600 bg-blue-50',
    icon: FileText,
    iconBg: 'bg-blue-50',
    subLabel: 'Saved Material',
  };
}

export function BookmarksScreen() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState(0);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [activeFolder, setActiveFolder] = useState(0);
  const [openingMaterialId, setOpeningMaterialId] = useState<string | null>(null);

  const bookmarksQuery = useQuery({
    queryKey: ['materials', 'bookmarks'],
    queryFn: () => materialsApi.listBookmarks({ page: 1, limit: 200 }),
    enabled: !!user,
  });

  const removeBookmarkMutation = useMutation({
    mutationFn: (materialId: string) => materialsApi.toggleBookmark(materialId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['materials', 'bookmarks'] });
    },
  });

  const bookmarkList = bookmarksQuery.data?.data ?? [];

  const derivedStats = useMemo(() => {
    const pdfCount = bookmarkList.filter((item) => item.kind === 'pdf').length;
    const noteCount = bookmarkList.filter((item) => item.kind === 'note').length;
    const videoCount = bookmarkList.filter((item) => item.kind === 'video').length;
    return {
      total: bookmarkList.length,
      pdfCount,
      noteCount,
      videoCount,
    };
  }, [bookmarkList]);

  const visibleBookmarks = useMemo(() => {
    switch (activeTab) {
      case 2:
        return bookmarkList.filter((item) => item.kind === 'note');
      case 3:
        return bookmarkList.filter((item) => item.kind === 'pdf' || item.kind === 'audio');
      case 5:
        return bookmarkList.filter((item) => item.kind === 'video');
      case 1:
      case 4:
        return [];
      default:
        return bookmarkList;
    }
  }, [activeTab, bookmarkList]);

  const folders = useMemo(() => [
    { name: folderTabs[0], count: derivedStats.total },
    { name: folderTabs[1], count: 0 },
    { name: folderTabs[2], count: derivedStats.noteCount },
    { name: folderTabs[3], count: derivedStats.videoCount },
    { name: folderTabs[4], count: derivedStats.pdfCount },
  ], [derivedStats]);

  useEffect(() => {
    const folderIndex = [0, 1, 2, 5, 3].indexOf(activeTab);
    if (folderIndex >= 0) {
      setActiveFolder(folderIndex);
    }
  }, [activeTab]);

  const handleOpenMaterial = async (item: BookmarkedMaterial) => {
    try {
      setOpeningMaterialId(item.id);
      const res = await materialsApi.getSignedUrl(item.id);
      if (res.signedUrl) {
        window.open(res.signedUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (error) {
      console.warn('Failed to open bookmarked material', error);
    } finally {
      setOpeningMaterialId(null);
    }
  };

  const handleShareMaterial = async (item: BookmarkedMaterial) => {
    try {
      const res = await materialsApi.getSignedUrl(item.id);
      const url = res.signedUrl || window.location.origin + '/user/materials';
      const title = item.titleEn || item.titleTa;
      const text = item.summaryEn || item.summaryTa || 'Saved study material';

      if (navigator.share) {
        await navigator.share({ title, text, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      }
    } catch (error) {
      console.warn('Failed to share bookmarked material', error);
    }
  };

  if (isAuthLoading) {
    return (
      <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center text-gray-500">
        Loading bookmarks...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center text-gray-500">
        Sign in to view your bookmarks.
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      
      {/* Main Content */}
      <div className="flex-1 space-y-6">
        
        {/* Top Header Filter Row */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100">
           <div className="flex gap-8 overflow-x-auto no-scrollbar pb-px">
              {bookmarkTabs.map((tab, i) => (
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

        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{derivedStats.total} Bookmarks</p>

        {/* Bookmarks List */}
        <div className="space-y-4">
          {bookmarksQuery.isLoading ? (
            <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center text-gray-500">
              Loading bookmarks...
            </div>
          ) : visibleBookmarks.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center text-gray-500">
              No bookmarks found in this section.
            </div>
          ) : visibleBookmarks.map((item) => {
            const meta = getBookmarkMeta(item);
            const Icon = meta.icon;
            const title = item.titleEn || item.titleTa;
            const subtitle = item.summaryEn || item.summaryTa || `${meta.subLabel}${item.totalPages ? ` • ${item.totalPages} Pages` : ''}`;
            const tags = [item.topicNameEn || item.topicNameTa, item.examNameEn].filter(Boolean) as string[];

            return (
            <div key={item.id} onClick={() => handleOpenMaterial(item)} className={`bg-white border border-gray-100 rounded-2xl p-5 flex gap-6 hover:shadow-md transition-shadow group cursor-pointer relative overflow-hidden ${openingMaterialId === item.id ? 'opacity-70' : ''}`}>
              <div className={`w-14 h-14 rounded-2xl ${meta.iconBg} flex items-center justify-center shrink-0`}>
                <Icon size={24} className={meta.typeColor.split(' ')[0]} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-2">
                   <div className="space-y-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${meta.typeColor}`}>{meta.type}</span>
                      <h4 className="font-bold text-[#0F172A] text-lg leading-tight group-hover:text-blue-600 transition-colors truncate">{title}</h4>
                   </div>
                   <div className="flex flex-col items-end gap-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase">{formatBookmarkDate(item.bookmarkedAt)}</span>
                      <div className="relative">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(openMenuId === item.id ? null : item.id);
                          }}
                          className="p-1 text-gray-300 hover:text-gray-600"
                        >
                          <MoreVertical size={18} />
                        </button>
                        {openMenuId === item.id && (
                          <div className="absolute right-0 mt-2 w-36 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-20">
                            <button onClick={async (e) => { e.stopPropagation(); await handleShareMaterial(item); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Share</button>
                            <button disabled onClick={(e) => e.stopPropagation()} className="w-full text-left px-4 py-2 text-xs font-bold text-gray-300 cursor-not-allowed hover:bg-gray-50">Move to Folder</button>
                            <button onClick={async (e) => { e.stopPropagation(); await removeBookmarkMutation.mutateAsync(item.id); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50">Remove</button>
                          </div>
                        )}
                      </div>
                   </div>
                </div>
                <p className="text-[#64748B] text-xs font-medium mb-4">{subtitle}</p>
                <div className="flex gap-2">
                   {tags.map(tag => (
                     <span key={tag} className="px-3 py-1 rounded-full bg-gray-50 text-[10px] font-bold text-gray-500 uppercase tracking-widest">{tag}</span>
                   ))}
                </div>
              </div>
            </div>
          );})}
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
              {folders.map((f, i) => {
                const isActive = activeFolder === i;
                return (
                <button key={f.name} onClick={() => { setActiveFolder(i); setActiveTab([0, 1, 2, 5, 3][i]); }} className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-gray-50/50 text-[#0F172A] hover:bg-gray-50'}`}>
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
             { label: 'Total Bookmarks', value: String(derivedStats.total), icon: <Bookmark size={14} />, color: 'text-blue-600', bg: 'bg-blue-50' },
             { label: 'Questions', value: '0', icon: <HelpCircle size={14} />, color: 'text-purple-600', bg: 'bg-purple-50' },
             { label: 'Materials', value: String(derivedStats.pdfCount), icon: <FileText size={14} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
             { label: 'Notes', value: String(derivedStats.noteCount), icon: <BookOpen size={14} />, color: 'text-orange-600', bg: 'bg-orange-50' },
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
              {bookmarkList.slice(0, 5).map((item) => {
                const meta = getBookmarkMeta(item);
                const Icon = meta.icon;
                return (
                <div key={item.id} className="flex gap-4 group cursor-pointer" onClick={() => handleOpenMaterial(item)}>
                  <div className={`w-8 h-8 rounded-lg ${meta.iconBg} flex items-center justify-center shrink-0`}>
                <Icon size={16} className={meta.typeColor.split(' ')[0]} /> 
                    </div>
                    <div className="flex-1 min-w-0">
                    <h4 className="text-[11px] font-bold text-[#0F172A] truncate group-hover:text-blue-600 transition-colors">{item.titleEn || item.titleTa}</h4>
                    <span className="text-[9px] font-bold text-gray-300 uppercase">{formatBookmarkDate(item.bookmarkedAt)}</span>
                    </div>
                 </div>
              );})}
           </div>
           
           <button className="w-full py-3 rounded-xl border border-gray-100 text-blue-600 text-xs font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all">
              View All Bookmarks <ArrowRight size={14} />
           </button>
        </div>

      </div>
    </div>
  );
}
