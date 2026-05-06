"use strict";

import React, { useState } from 'react';
import { AdminSidebar } from './AdminSidebar';

export function AdminLayout({ children, activeTab, setActiveTab }: { children: React.ReactNode, activeTab: string, setActiveTab: (tab: string) => void }) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-admin-bg selection:bg-blue-100 selection:text-blue-900">
      <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        {children}
      </div>
    </div>
  );
}
