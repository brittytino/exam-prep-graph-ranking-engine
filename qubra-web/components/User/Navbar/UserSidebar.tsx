'use client';

import React, { useState } from 'react';
import {
  Home, BookOpen, FileText, ClipboardList, BarChart2, Sparkles,
  Trophy, PieChart, CreditCard, Bookmark, Download,
  Settings, HelpCircle, ArrowRight, X, LogOut, Brain
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LogoutDialog } from '../../Common/LogoutDialog';
import { useUser } from '@/hooks/useUser';

interface UserSidebarProps {
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
  isMobileOpen?: boolean;
  onClose?: () => void;
}

export function UserSidebar({ activeTab, setActiveTab, isMobileOpen, onClose }: UserSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useUser();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const mainLinks = [
    { name: 'Dashboard', icon: Home, key: 'dashboard' },
    { name: 'Learn', icon: BookOpen, key: 'learn' },
    { name: 'Materials', icon: FileText, key: 'materials' },
    { name: 'Tests', icon: ClipboardList, key: 'tests' },
    { name: 'Revision Center', icon: Brain, key: 'revision' },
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

  const sidebarContent = (
    <div className="w-[280px] bg-white h-full border-r border-gray-100 flex flex-col overflow-y-auto no-scrollbar" style={{ userSelect: 'none' }}>
      {/* Logo */}
      <div className="h-[88px] px-6 mb-4 sticky top-0 bg-white flex items-center justify-between z-10 border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-4">
          <img src="/assets/Qubra-logo.png" alt="Qubra Logo" className="h-8 w-auto object-contain" />
          <h1 className='text-2xl font-bold'>Qubra</h1>
        </div>
        {isMobileOpen && (
          <button onClick={onClose} className="lg:hidden p-2 text-gray-400 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        )}
      </div>

      <div className="flex-1 px-4 flex flex-col gap-6">
        {/* Main Navigation */}
        <div className="space-y-1">
          {mainLinks.map((link) => {
            const href = link.key === 'dashboard' ? '/user' : `/user/${link.key}`;
            const isActive = pathname === href || (link.key === 'dashboard' && pathname === '/user');
            
            return (
              <Link
                key={link.name}
                href={href}
                onClick={onClose}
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

        <div className="h-px bg-gray-100 mx-4"></div>

        {/* Bottom Navigation */}
        <div className="space-y-1">
          {bottomLinks.map((link) => {
            const href = `/user/${link.key}`;
            const isActive = pathname === href;
            
            return (
              <Link
                key={link.name}
                href={href}
                onClick={onClose}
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
        <div className="pb-4">
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-5 relative overflow-hidden text-white shadow-lg shadow-blue-200">
             <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={18} className="text-blue-200" />
                <h4 className="font-bold text-white text-[15px]">Go Premium</h4>
              </div>
              <p className="text-blue-100 text-[13px] leading-relaxed mb-4 font-medium">
                Unlock all features and study without limits.
              </p>
              <button className="w-full bg-white text-blue-600 hover:bg-blue-50 rounded-xl py-2.5 text-[14px] font-bold flex items-center justify-center gap-2 transition-all">
                Upgrade Now
                <ArrowRight size={16} strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Profile Footer */}
        <div className="mt-auto pb-6 pt-4 border-t border-gray-100">
           <button 
            onClick={() => setShowLogoutDialog(true)}
            className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 transition-all group"
           >
              <img 
                src={user?.profilePictureUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=random`}
                alt="Profile" 
                className="w-10 h-10 rounded-full border-2 border-white shadow-sm object-cover"
              />
              <div className="text-left flex-1 min-w-0">
                <p className="text-sm font-bold text-[#0F172A] truncate">{user?.fullName || "User"}</p>
                <p className="text-[11px] font-medium text-[#64748B] flex items-center gap-1 group-hover:text-red-500 transition-colors">
                   <LogOut size={10} /> Logout Account
                </p>
              </div>
           </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop View */}
      <div className="hidden lg:block h-full">
        {sidebarContent}
      </div>

      {/* Mobile View */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="lg:hidden fixed inset-y-0 left-0 z-[101] h-full"
            >
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <LogoutDialog 
        isOpen={showLogoutDialog}
        onClose={() => setShowLogoutDialog(false)}
        onConfirm={handleLogout}
      />
    </>
  );
}

