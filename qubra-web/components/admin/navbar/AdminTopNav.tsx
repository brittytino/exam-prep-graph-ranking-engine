'use client';

import React, { useState } from 'react';
import { Search, Bell, Settings, LogOut, Search as SearchIcon } from 'lucide-react';
import { LogoutDialog } from '../../Common/LogoutDialog';
import { useRouter } from 'next/navigation';

export function AdminTopNav({ activeTab }: { activeTab: string }) {
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  return (
    <nav className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-30">
      {/* Page Title */}
      <div className="flex flex-col">
        <h1 className="text-xl font-bold text-gray-900 capitalize">{activeTab.replace('-', ' ')}</h1>
        <p className="text-xs text-gray-400 font-medium">Qubra Administration Console</p>
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-6">
        {/* Search */}
        <div className="hidden md:flex items-center relative group">
          <SearchIcon size={18} className="absolute left-3 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Global Search..."
            className="pl-10 pr-4 py-2 bg-gray-50 border border-transparent rounded-xl text-sm focus:outline-none focus:bg-white focus:border-blue-500/30 transition-all w-64 font-medium"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        {/* Settings */}
        <button className="p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all">
          <Settings size={20} />
        </button>

        <div className="h-8 w-px bg-gray-100 mx-2"></div>

        {/* Profile / Logout */}
        <button 
          onClick={() => setShowLogoutDialog(true)}
          className="flex items-center gap-3 pl-2 pr-1 py-1 rounded-full hover:bg-gray-50 transition-all group"
        >
          <img 
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" 
            alt="Admin" 
            className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200"
          />
          <div className="hidden sm:block text-left mr-2">
            <p className="text-sm font-bold text-gray-900 leading-none mb-1">Administrator</p>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Super Admin</p>
          </div>
          <div className="p-2 bg-red-50 text-red-500 rounded-lg group-hover:bg-red-500 group-hover:text-white transition-all shadow-sm">
            <LogOut size={16} />
          </div>
        </button>
      </div>

      <LogoutDialog 
        isOpen={showLogoutDialog}
        onClose={() => setShowLogoutDialog(false)}
        onConfirm={handleLogout}
      />
    </nav>
  );
}
