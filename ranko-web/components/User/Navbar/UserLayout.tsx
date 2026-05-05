'use client';

import { usePathname } from 'next/navigation';
import { UserSidebar } from './UserSidebar';
import { UserTopNav } from './UserTopNav';

export function UserLayout({ 
  children,
  activeTab,
  setActiveTab
}: { 
  children: React.ReactNode,
  activeTab?: string,
  setActiveTab?: (tab: string) => void
}) {
  const pathname = usePathname();
  const currentActiveTab = activeTab || (pathname === '/user' ? 'dashboard' : pathname.split('/').pop() || 'dashboard');

  return (
    <div className="flex h-[111.11vh] bg-white overflow-hidden" style={{ zoom: 0.9 }}>
      <UserSidebar activeTab={currentActiveTab} setActiveTab={setActiveTab} />
      <div className="flex-1 ml-[280px] flex flex-col h-full overflow-hidden">
        <div className=" bg-white shrink-0">
          <UserTopNav activeTab={currentActiveTab} />
        </div>
        <main className="flex-1 overflow-y-auto custom-scrollbar px-8 pb-8">
          <div className="max-w-[1600px]  bg-white mx-auto pt-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
