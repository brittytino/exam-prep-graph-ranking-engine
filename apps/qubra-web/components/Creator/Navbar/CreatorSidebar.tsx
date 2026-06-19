'use client';

import React, { useState } from 'react';
import {
  LayoutDashboard, BookOpen, FileText, Wallet, Settings, HelpCircle, ArrowRight, X, LogOut, FileUp
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LogoutDialog } from '../../common/LogoutDialog';
import { useUser } from '@/hooks/useUser';

interface CreatorSidebarProps {
  isMobileOpen?: boolean;
  onClose?: () => void;
}

export function CreatorSidebar({ isMobileOpen, onClose }: CreatorSidebarProps) {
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
    { name: 'Dashboard', icon: LayoutDashboard, key: 'dashboard' },
    { name: 'My Materials', icon: BookOpen, key: 'materials' },
    { name: 'Submissions', icon: FileText, key: 'submissions' },
    { name: 'Earnings & Wallet', icon: Wallet, key: 'earnings' },
  ];

  const bottomLinks = [
    { name: 'Back to User Portal', icon: ArrowRight, key: 'back-to-user' },
    { name: 'Settings', icon: Settings, key: 'settings' },
    { name: 'Creator Support', icon: HelpCircle, key: 'support' },
  ];

  const sidebarContent = (
    <div className="w-[280px] bg-white h-full border-r border-gray-100 flex flex-col overflow-y-auto no-scrollbar" style={{ userSelect: 'none' }}>
      {/* Logo */}
      <div className="h-[88px] px-6 mb-4 sticky top-0 bg-white flex items-center justify-between z-10 border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-4">
          <img src="/assets/Qubra-logo.png" alt="Qubra Logo" className="h-8 w-auto object-contain" />
          <h1 className='text-2xl font-bold'>Creator</h1>
        </div>
        {isMobileOpen && (
          <button onClick={onClose} className="lg:hidden p-3.5 -mr-2 text-gray-400 hover:bg-gray-100 rounded-xl flex items-center justify-center min-w-[48px] min-h-[48px]">
            <X size={24} />
          </button>
        )}
      </div>

      <div className="flex-1 px-4 flex flex-col gap-6">
        {/* Main Navigation */}
        <div className="space-y-1">
          {mainLinks.map((link) => {
            const href = link.key === 'dashboard' ? '/creator' : `/creator/${link.key}`;
            const isActive = pathname === href || (link.key === 'dashboard' && pathname === '/creator');
            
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
            const href = link.key === 'back-to-user' ? '/user' : `/creator/${link.key}`;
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

        {/* Upload Button */}
        <div className="pb-4 mt-auto">
          <Link href="/creator/upload" onClick={onClose} className="w-full bg-blue-600 text-white rounded-xl py-3 text-[14px] font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-500/20 hover:bg-blue-700">
            <FileUp size={18} />
            Upload Material
          </Link>
        </div>

        {/* Profile Footer */}
        <div className="pb-6 pt-4 border-t border-gray-100">
           <button 
            onClick={() => setShowLogoutDialog(true)}
            className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 transition-all group"
           >
              <img 
                src={user?.profilePictureUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'Creator')}&background=random`}
                alt="Profile" 
                className="w-10 h-10 rounded-full border-2 border-white shadow-sm object-cover"
              />
              <div className="text-left flex-1 min-w-0">
                <p className="text-sm font-bold text-[#0F172A] truncate">{user?.fullName || "Creator"}</p>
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
