'use client';

import React from 'react';
import { Search, Bell, MessageSquare, ChevronDown, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function AdminHeader({ title, breadcrumbs }: { title: string, breadcrumbs?: string[] }) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/login');
    }
  };

  return (
    <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0">
      <div className="flex flex-col">
        {breadcrumbs ? (
          <div className="flex items-center gap-2 text-sm text-gray-500">
            {breadcrumbs.map((crumb, i) => (
              <React.Fragment key={i}>
                <span className={i === breadcrumbs.length - 1 ? 'text-gray-900 font-bold' : 'cursor-pointer hover:text-gray-900'}>
                  {crumb}
                </span>
                {i < breadcrumbs.length - 1 && <span>›</span>}
              </React.Fragment>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex items-center gap-6">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-blue-500" />
          <input 
            type="text" 
            placeholder="Search anything..." 
            className="w-64 pl-10 pr-12 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-medium text-gray-500 bg-white border border-gray-200 rounded">⌘</kbd>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-medium text-gray-500 bg-white border border-gray-200 rounded">K</kbd>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="relative p-2 text-gray-500 hover:text-gray-900 transition-colors bg-gray-50 rounded-full">
            <Bell className="w-5 h-5" />
            <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">8</span>
          </button>
          <button className="relative p-2 text-gray-500 hover:text-gray-900 transition-colors bg-gray-50 rounded-full">
            <MessageSquare className="w-5 h-5" />
            <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">3</span>
          </button>
        </div>

        <div className="w-px h-8 bg-gray-200"></div>

        <button className="flex items-center gap-3 hover:bg-gray-50 p-1.5 rounded-lg transition-colors">
          <img 
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" 
            alt="Profile" 
            className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200"
          />
          <div className="text-left hidden md:block">
            <p className="text-sm font-semibold text-gray-900 leading-tight">Admin</p>
            <p className="text-xs text-gray-500">Super Admin</p>
          </div>
          <ChevronDown className="w-4 h-4 text-gray-500" />
        </button>

        {/* Logout */}
        <button 
          onClick={handleLogout}
          className="relative p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors bg-gray-50 rounded-full"
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
