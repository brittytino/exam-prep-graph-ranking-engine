'use client';

import React, { useState } from 'react';
import { Search, Bell, ChevronDown, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/hooks/useUser';
import { LogoutDialog } from '../../Common/LogoutDialog';
import { GlobalSearchModal } from '../Common/GlobalSearchModal';
import { NotificationPanel } from './NotificationPanel';

export function UserTopNav({ 
  activeTab = 'dashboard',
  onLogoutClick
}: { 
  activeTab?: string,
  onLogoutClick?: () => void
}) {
  const { user, isLoading } = useUser();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const getPageContent = (tab: string) => {
    const firstName = user?.fullName?.split(' ')[0] || 'User';
    
    switch (tab) {
      case 'dashboard':
        return {
          title: <>Good Evening, <span className="text-[#1D4ED8]">{isLoading ? '...' : firstName}!</span></>,
          subtitle: "Let's achieve your goal today!"
        };
      case 'learn':
        return {
          title: "Learning Hub",
          subtitle: "Continue your learning journey"
        };
      case 'materials':
        return {
          title: "Study Materials",
          subtitle: "Access your books and notes"
        };
      case 'tests':
        return {
          title: "Practice Tests",
          subtitle: "Test your knowledge and improve"
        };
      case 'analytics':
        return {
          title: "Performance Analytics",
          subtitle: "Track your progress and growth"
        };
      case 'leaderboard':
        return {
          title: "Leaderboard",
          subtitle: "See where you stand among peers"
        };
      case 'progress':
        return {
          title: "My Progress",
          subtitle: "Detailed view of your achievements"
        };
      case 'payments':
        return {
          title: "Payments & Billing",
          subtitle: "Manage your subscriptions and invoices"
        };
      case 'bookmarks':
        return {
          title: "Saved Items",
          subtitle: "Quick access to your bookmarks"
        };
      case 'downloads':
        return {
          title: "Offline Access",
          subtitle: "Manage your downloaded materials"
        };
      case 'settings':
        return {
          title: "Account Settings",
          subtitle: "Manage your profile and preferences"
        };
      case 'help':
        return {
          title: "Help & Support",
          subtitle: "We're here to assist you"
        };
      default:
        return {
          title: "Welcome Back!",
          subtitle: "Explore your dashboard"
        };
    }
  };

  const content = getPageContent(activeTab);

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between w-full h-full py-4 lg:py-0 px-4 md:px-8 bg-transparent gap-4">
      {/* Welcome Message */}
      <div className="animate-in fade-in slide-in-from-left duration-500">
        <h1 className="text-xl md:text-[26px] font-bold text-[#0F172A] tracking-tight mb-1 flex items-center gap-2">
          {content.title}
        </h1>
        <p className="text-[#64748B] text-sm md:text-[15px] font-medium">{content.subtitle}</p>
      </div>

      <div className="flex items-center gap-3 md:gap-6 w-full md:w-auto overflow-x-auto no-scrollbar pb-2 md:pb-0">
        {/* Search Bar */}
        <div className="relative group flex-1 md:flex-none min-w-[200px]" onClick={() => setIsSearchOpen(true)}>
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search size={18} className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
          </div>
          <input
            type="text"
            readOnly
            placeholder="Search..."
            className="w-full md:w-[300px] lg:w-[360px] pl-11 pr-12 py-3 rounded-2xl border border-gray-200 bg-white hover:border-blue-300 transition-all text-sm font-medium shadow-sm cursor-text"
          />
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <kbd className="hidden md:inline-block px-2 py-0.5 rounded-md bg-gray-100 border border-gray-200 text-xs text-gray-500 font-sans font-medium">
              /
            </kbd>
          </div>
        </div>

        {/* Notifications */}
        <div className="relative flex-shrink-0">
          <button 
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className={`relative p-3 rounded-full border border-gray-200 transition-colors shadow-sm flex-shrink-0 ${
              isNotifOpen ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-white hover:bg-gray-50 text-gray-600'
            }`}
          >
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-4 h-4 bg-[#EF4444] border-2 border-white rounded-full flex items-center justify-center text-[9px] font-bold text-white">
              2
            </span>
          </button>
        </div>

        {/* User Profile */}
        <button 
          onClick={onLogoutClick}
          className="flex items-center gap-3 pl-2 pr-4 py-1.5 rounded-full hover:bg-gray-100 transition-colors flex-shrink-0"
        >
          {isLoading ? (
            <div className="w-10 h-10 rounded-full border-2 border-white shadow-sm bg-gray-200 animate-pulse" />
          ) : (
            <img
              src={user?.profilePictureUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=random`}
              alt={user?.fullName || "User"}
              className="w-10 h-10 rounded-full border-2 border-white shadow-sm object-cover"
            />
          )}
          <div className="text-left hidden sm:block">
            {isLoading ? (
              <>
                <div className="h-4 w-24 bg-gray-200 rounded animate-pulse mb-1"></div>
                <div className="h-3 w-16 bg-gray-200 rounded animate-pulse"></div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-[#0F172A] leading-tight">{user?.fullName || "User"}</p>
                  {user?.role === 'admin' && (
                    <a 
                      href="/internal" 
                      className="px-2 py-0.5 rounded bg-red-100 text-[10px] font-bold text-red-600 hover:bg-red-200 transition-colors uppercase tracking-wider"
                    >
                      Admin
                    </a>
                  )}
                </div>
                <p className="text-[12px] font-medium text-[#64748B]">{user?.targetExams?.[0]?.code || 'Aspirant'}</p>
              </>
            )}
          </div>
          <ChevronDown size={16} className="text-gray-400 ml-1 hidden sm:block" />
        </button>

        {/* Logout */}
        <button 
          onClick={onLogoutClick}
          className="relative p-3 rounded-full bg-white border border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors shadow-sm text-gray-600 flex-shrink-0"
          title="Logout"
        >
          <LogOut size={20} />
        </button>
      </div>

      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <NotificationPanel isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
    </div>
  );
}

