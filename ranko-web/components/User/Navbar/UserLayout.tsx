'use client';

import { usePathname } from 'next/navigation';
import { UserSidebar } from './UserSidebar';
import { UserTopNav } from './UserTopNav';
import { LogoutDialog } from '../../Common/LogoutDialog';
import { useState } from 'react';
import { Menu } from 'lucide-react';

export function UserLayout({ 
  children,
  activeTab,
  setActiveTab,
  showLogoutDialog,
  setShowLogoutDialog
}: { 
  children: React.ReactNode,
  activeTab?: string,
  setActiveTab?: (tab: string) => void,
  showLogoutDialog?: boolean,
  setShowLogoutDialog?: (show: boolean) => void
}) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [internalShowLogout, setInternalShowLogout] = useState(false);
  
  const showLogout = showLogoutDialog ?? internalShowLogout;
  const setShowLogout = setShowLogoutDialog ?? setInternalShowLogout;

  const pathname = usePathname();
  const currentActiveTab = activeTab || (pathname === '/user' ? 'dashboard' : pathname.split('/').pop() || 'dashboard');

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden relative selection:bg-blue-100 selection:text-blue-900">
      <UserSidebar 
        activeTab={currentActiveTab} 
        setActiveTab={setActiveTab} 
        isMobileOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden pb-16 lg:pb-0">
        <header className="bg-white shrink-0 z-10 relative border-b border-slate-100 flex items-center lg:h-[88px]">
          {/* Mobile Menu Button */}
          <button 
            onClick={() => setIsMobileSidebarOpen(true)}
            className="lg:hidden ml-4 p-2 text-slate-500 hover:bg-slate-50 rounded-xl transition-colors"
          >
            <Menu size={24} />
          </button>
          <div className="flex-1 h-full">
            <UserTopNav 
              activeTab={currentActiveTab} 
              onLogoutClick={() => setShowLogout(true)}
            />
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar px-4 md:px-8 pb-12 bg-[#F8FAFC]">
          <div className="max-w-[1600px] mx-auto pt-4 md:pt-8 w-full min-w-0">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around items-center h-16 px-4 z-50 safe-area-bottom">
        {[
          { id: 'dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', path: '/user' },
          { id: 'learn', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253', path: '/user/learn' },
          { id: 'materials', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z', path: '/user/materials' },
          { id: 'tests', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4', path: '/user/tests' },
          { id: 'settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z', path: '/user/settings' }
        ].map((item) => (
          <a
            key={item.id}
            href={item.path}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${currentActiveTab === item.id ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={currentActiveTab === item.id ? 2.5 : 2}>
              {item.id === 'settings' && <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />}
              {item.id === 'settings' && <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />}
              {item.id !== 'settings' && <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />}
            </svg>
            <span className="text-[10px] font-semibold capitalize">{item.id}</span>
          </a>
        ))}
      </div>

      <LogoutDialog 
        isOpen={showLogout}
        onClose={() => setShowLogout(false)}
        onConfirm={async () => {
          try {
            await fetch('/api/auth/logout', { method: 'POST' });
            window.location.href = '/login';
          } catch (err) {
            console.error('Logout failed:', err);
          }
        }}
      />
    </div>
  );
}
