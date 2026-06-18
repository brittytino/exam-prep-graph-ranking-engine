"use client";

import React, { useState } from 'react';
import { AdminSidebar } from './AdminSidebar';
import { Menu } from 'lucide-react';
import { AdminTopNav } from './AdminTopNav';

// Breadcrumb map: tab -> breadcrumb trail
const TAB_BREADCRUMBS: Record<string, string[]> = {
  dashboard:               ['Dashboard'],
  pipeline:                ['Dashboard', 'Data Pipeline'],
  users:                   ['Dashboard', 'Users'],
  tests:                   ['Dashboard', 'Tests'],
  questions:               ['Dashboard', 'Tests', 'Questions'],
  'edit-question':         ['Dashboard', 'Tests', 'Questions', 'Edit Question'],
  'create-test':           ['Dashboard', 'Tests', 'Create Test'],
  attempts:                ['Dashboard', 'Tests', 'Attempts'],
  'test-analytics':        ['Dashboard', 'Tests', 'Test Analytics'],
  reports:                 ['Dashboard', 'Reports'],
  'report-builder':        ['Dashboard', 'Reports', 'Report Builder'],
  'schedule-reports':      ['Dashboard', 'Reports', 'Schedule Reports'],
  'report-detail':         ['Dashboard', 'Reports', 'Report Detail'],
  payments:                ['Dashboard', 'Finance', 'Payments'],
  'payment-details':       ['Dashboard', 'Finance', 'Payments', 'Payment Details'],
  'payment-invoice':       ['Dashboard', 'Finance', 'Payments', 'Invoice'],
  coupons:                 ['Dashboard', 'Finance', 'Coupons & Offers'],
  'coupon-details':        ['Dashboard', 'Finance', 'Coupons & Offers', 'Coupon Details'],
  'create-coupon':         ['Dashboard', 'Finance', 'Coupons & Offers', 'Create Coupon'],
  transactions:            ['Dashboard', 'Finance', 'Transactions'],
  refunds:                 ['Dashboard', 'Finance', 'Refunds'],
  settings:                ['Dashboard', 'Settings'],
  roles:                   ['Dashboard', 'Settings', 'Roles & Permissions'],
  logs:                    ['Dashboard', 'Settings', 'Activity Logs'],
  announcements:           ['Dashboard', 'Engagement', 'Announcements'],
  'create-announcement':   ['Dashboard', 'Engagement', 'Announcements', 'Create Announcement'],
  'announcements-analytics': ['Dashboard', 'Engagement', 'Announcements', 'Analytics'],
  'announcements-history': ['Dashboard', 'Engagement', 'Announcements', 'History'],
  'announcements-review':  ['Dashboard', 'Engagement', 'Announcements', 'Review & Publish'],
  'announcements-success': ['Dashboard', 'Engagement', 'Announcements', 'Published'],
  submissions:             ['Dashboard', 'Submissions'],
  analytics:               ['Dashboard', 'Analytics'],
  notifications:           ['Dashboard', 'Engagement', 'Notifications'],
  newsletter:              ['Dashboard', 'Engagement', 'Newsletter'],
  courses:                 ['Dashboard', 'Courses'],
  categories:              ['Dashboard', 'Categories'],
  materials:               ['Dashboard', 'Materials'],
  content:                 ['Dashboard', 'Content'],
};

export function AdminLayout({ children, activeTab, setActiveTab }: {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const breadcrumbs = TAB_BREADCRUMBS[activeTab] ?? ['Dashboard', activeTab.replace(/-/g, ' ')];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F8FAFC] selection:bg-blue-100 selection:text-blue-900 font-sans">
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isCollapsed={!isSidebarOpen}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isMobileOpen={isMobileMenuOpen}
        closeMobileMenu={() => setIsMobileMenuOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        {/* Top Navbar with breadcrumbs */}
        <div className="flex items-center bg-white border-b border-gray-100">
          {!isMobileMenuOpen && (
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden ml-4 p-2 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <Menu size={24} />
            </button>
          )}
          <div className="flex-1">
            <AdminTopNav
              activeTab={activeTab}
              breadcrumbs={breadcrumbs}
              setActiveTab={setActiveTab}
            />
          </div>
        </div>

        {/* Content Area — pages manage their own scroll */}
        <div className="flex-1 overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
