"use strict";

import React, { useState } from 'react';
import { AdminSidebar } from './AdminSidebar';

export function AdminLayout({ children, activeTab, setActiveTab }: { children: React.ReactNode, activeTab: string, setActiveTab: (tab: string) => void }) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-50/50">
      <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
