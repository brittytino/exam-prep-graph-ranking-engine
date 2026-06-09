'use client';

import { ReactNode, useState, useEffect } from 'react';
import { CreatorSidebar } from '@/components/Creator/Navbar/CreatorSidebar';
import { CreatorTopNav } from '@/components/Creator/Navbar/CreatorTopNav';
import { AuthGuard } from '@/providers/AuthGuard';
import { usePathname } from 'next/navigation';

export default function CreatorLayout({ children }: { children: ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const getPageTitle = () => {
    if (pathname.includes('/materials')) return 'My Materials';
    if (pathname.includes('/submissions')) return 'Submissions';
    if (pathname.includes('/earnings')) return 'Earnings & Wallet';
    if (pathname.includes('/settings')) return 'Settings';
    if (pathname.includes('/upload')) return 'Upload Material';
    if (pathname.includes('/onboarding')) return 'Creator Onboarding';
    return 'Creator Dashboard';
  };

  const getBreadcrumbs = () => {
    return ['Creator', getPageTitle()];
  };

  return (
    <AuthGuard>
      <div className="flex h-screen bg-[#F8FAFC]">
        <CreatorSidebar 
          isMobileOpen={isMobileMenuOpen} 
          onClose={() => setIsMobileMenuOpen(false)} 
        />
        
        <div className="flex-1 flex flex-col min-w-0">
          <CreatorTopNav 
            onMenuClick={() => setIsMobileMenuOpen(true)}
            title={getPageTitle()}
            breadcrumbs={getBreadcrumbs()}
          />
          <main className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
