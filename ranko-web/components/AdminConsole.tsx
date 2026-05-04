"use client";

import React, { useState } from 'react';
import { AdminLayout } from './admin/AdminLayout';
import { AdminDashboard } from './admin/AdminDashboard';
import { AdminUsersList } from './admin/AdminUsersList';
import { AdminTestsList } from './admin/AdminTestsList';
import { AdminTestAnalytics } from './admin/AdminTestAnalytics';

export function AdminConsole() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'users':
        return <AdminUsersList />;
      case 'tests':
        return <AdminTestsList />;
      case 'test-analytics':
        return <AdminTestAnalytics />;
      default:
        return (
          <div className="flex-1 flex items-center justify-center bg-[#F8FAFC]">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-400 mb-2">Coming Soon</h2>
              <p className="text-gray-500">The {activeTab} section is under construction.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <AdminLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </AdminLayout>
  );
}
