'use client';

import React from 'react';
import { Menu, Bell, Search, Sparkles } from 'lucide-react';

interface CreatorTopNavProps {
  onMenuClick?: () => void;
  title?: string;
  breadcrumbs?: string[];
}

export function CreatorTopNav({ onMenuClick, title, breadcrumbs }: CreatorTopNavProps) {
  return (
    <div className="h-[88px] px-6 lg:px-10 flex items-center justify-between bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
      <div className="flex items-center gap-4 flex-1">
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-2 text-gray-500 hover:bg-gray-100 rounded-lg"
        >
          <Menu size={24} />
        </button>
        
        <div className="hidden md:block">
          {breadcrumbs && (
            <div className="flex items-center gap-2 text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">
              {breadcrumbs.map((crumb, i) => (
                <React.Fragment key={crumb}>
                  <span>{crumb}</span>
                  {i < breadcrumbs.length - 1 && <span>/</span>}
                </React.Fragment>
              ))}
            </div>
          )}
          <h2 className="text-xl font-bold text-[#0F172A]">{title || 'Creator Dashboard'}</h2>
        </div>
      </div>

      <div className="flex items-center gap-4 lg:gap-6">
        {/* Search */}
        <div className="hidden md:flex relative group">
          <input 
            type="text"
            placeholder="Search..."
            className="w-[240px] bg-gray-50 border border-transparent focus:border-blue-100 focus:bg-white rounded-xl py-2.5 pl-10 pr-4 text-sm font-medium outline-none transition-all"
          />
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
        </div>

        {/* Notifications */}
        <button className="relative p-2.5 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors">
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
      </div>
    </div>
  );
}
