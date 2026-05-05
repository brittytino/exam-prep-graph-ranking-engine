'use client';

import React from 'react';
import {
  Home, BookOpen, FileText, ClipboardList, BarChart2, Sparkles,
  Trophy, PieChart, CreditCard, Bookmark, Download,
  Settings, HelpCircle, ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface UserSidebarProps {
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
}

export function UserSidebar({ activeTab, setActiveTab }: UserSidebarProps) {
  const pathname = usePathname();

  const mainLinks = [
    { name: 'Dashboard', icon: Home, key: 'dashboard' },
    { name: 'Learn', icon: BookOpen, key: 'learn' },
    { name: 'Materials', icon: FileText, key: 'materials' },
    { name: 'Tests', icon: ClipboardList, key: 'tests' },
    { name: 'Analytics', icon: BarChart2, key: 'analytics' },
    { name: 'Leaderboard', icon: Trophy, key: 'leaderboard' },
    { name: 'My Progress', icon: PieChart, key: 'progress' },
    { name: 'Payments', icon: CreditCard, key: 'payments' },
  ];

  const bottomLinks = [
    { name: 'Bookmarks', icon: Bookmark, key: 'bookmarks' },
    { name: 'Downloads', icon: Download, key: 'downloads' },
    { name: 'Settings', icon: Settings, key: 'settings' },
    { name: 'Help & Support', icon: HelpCircle, key: 'help' },
  ];

  return (
    <div className="w-[280px] bg-white h-full border-r border-gray-100 flex flex-col fixed left-0 top-0 overflow-y-auto custom-scrollbar" style={{ userSelect: 'none' }}>

      {/* Logo */}
      <div className="p-6 pt-8 pb-4 mb-4 sticky top-0 bg-white flex z-10 border-b-2">
        <img src="/assets/Ranko-logo.png" alt="Ranko Logo" className="h-8 w-auto object-contain" />
      
      <h1 className='text-3xl pl-4 font-bold'>Ranko</h1></div>

      <div className="flex-1 px-4 flex flex-col gap-8">

        {/* Main Navigation */}
        <div className="space-y-1.5">
          {mainLinks.map((link) => {
            const href = link.key === 'dashboard' ? '/user' : `/user/${link.key}`;
            const isActive = pathname === href || (link.key === 'dashboard' && pathname === '/user');
            
            return (
              <Link
                key={link.name}
                href={href}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-[15px] ${isActive
                    ? 'bg-[#1D4ED8] text-white shadow-md shadow-blue-500/20'
                    : 'text-[#64748B] hover:bg-gray-50 hover:text-[#0F172A]'
                  }`}
              >
                <link.icon size={20} strokeWidth={isActive ? 2.5 : 2} className={isActive ? 'text-white' : 'text-gray-400'} />
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Divider */}
        <div className="h-px bg-gray-200 mx-4"></div>

        {/* Bottom Navigation */}
        <div className="space-y-1.5">
          {bottomLinks.map((link) => {
            const href = `/user/${link.key}`;
            const isActive = pathname === href;
            
            return (
              <Link
                key={link.name}
                href={href}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-[15px] ${isActive
                    ? 'bg-[#1D4ED8] text-white shadow-md shadow-blue-500/20'
                    : 'text-[#64748B] hover:bg-gray-50 hover:text-[#0F172A]'
                  }`}
              >
                <link.icon size={20} strokeWidth={isActive ? 2.5 : 2} className={isActive ? 'text-white' : 'text-gray-400'} />
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Premium Banner */}
        <div className="mt-auto pt-4">
          <div className="bg-[#FFFBEB] rounded-2xl p-5 border border-amber-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-200/40 rounded-full blur-2xl -mr-10 -mt-10"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={18} className="text-amber-500" />
                <h4 className="font-bold text-[#92400E] text-[15px]">Go Premium</h4>
              </div>
              <p className="text-[#92400E]/70 text-[13px] leading-relaxed mb-4 font-medium">
                Unlock all features and study without limits.
              </p>
              <button className="w-full bg-[#1D4ED8] hover:bg-blue-700 text-white rounded-xl py-2.5 text-[14px] font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-500/20">
                Upgrade Now
                <ArrowRight size={16} strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
