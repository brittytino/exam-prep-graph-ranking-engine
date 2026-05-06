"use client";

import React, { useState } from 'react';
import { AdminLayout } from '../navbar/AdminLayout';
import { AdminDashboard } from '../pages/AdminDashboard';
import { AdminUsersList } from '../pages/AdminUsersList';
import { AdminTestsList } from '../pages/AdminTestsList';
import { AdminTestAnalytics } from '../pages/AdminTestAnalytics';
import { AdminSettings } from '../pages/AdminSettings';
import { AdminRolesPermissions } from '../pages/AdminRolesPermissions';
import { AdminQuestions } from '../pages/AdminQuestions';
import { AdminEditQuestion } from '../pages/AdminEditQuestion';
import { AdminTestAttempts } from '../pages/AdminTestAttempts';
import { AdminCreateTest } from '../pages/AdminCreateTest';
import { AdminPaymentDetails } from '../pages/AdminPaymentDetails';
import { AdminPaymentInvoice } from '../pages/AdminPaymentInvoice';
import { AdminCouponDetails } from '../pages/AdminCouponDetails';
import { AdminCreateCoupon } from '../pages/AdminCreateCoupon';
import { AdminTransactions } from '../pages/AdminTransactions';
import { AdminRefunds } from '../pages/AdminRefunds';
import { AdminActivityLogs } from '../pages/AdminActivityLogs';
import { AdminReports } from '../pages/AdminReports';
import { AdminReportBuilder } from '../pages/AdminReportBuilder';
import { AdminScheduleReports } from '../pages/AdminScheduleReports';
import { AdminReportDetail } from '../pages/AdminReportDetail';
import { AdminAnnouncements } from '../pages/AdminAnnouncements';

export function AdminConsole() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    const props = { setActiveTab };
    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard {...props} />;
      case 'users':
        return <AdminUsersList {...props} />;
      case 'tests':
        return <AdminTestsList {...props} />;
      case 'questions':
        return <AdminQuestions {...props} />;
      case 'edit-question':
        return <AdminEditQuestion {...props} />;
      case 'create-test':
        return <AdminCreateTest {...props} />;
      case 'attempts':
        return <AdminTestAttempts {...props} />;
      case 'test-analytics':
        return <AdminTestAnalytics {...props} />;
      case 'reports':
        return <AdminReports {...props} />;
      case 'report-builder':
        return <AdminReportBuilder {...props} />;
      case 'schedule-reports':
        return <AdminScheduleReports {...props} />;
      case 'report-detail':
        return <AdminReportDetail {...props} />;
      case 'payments':
        return <AdminTransactions {...props} />;
      case 'payment-details':
        return <AdminPaymentDetails {...props} />;
      case 'payment-invoice':
        return <AdminPaymentInvoice {...props} />;
      case 'coupons':
        return <AdminCouponDetails {...props} />;
      case 'create-coupon':
        return <AdminCreateCoupon {...props} />;
      case 'transactions':
        return <AdminTransactions {...props} />;
      case 'refunds':
        return <AdminRefunds {...props} />;
      case 'settings':
        return <AdminSettings {...props} />;
      case 'roles':
        return <AdminRolesPermissions {...props} />;
      case 'logs':
        return <AdminActivityLogs {...props} />;
      case 'announcements':
        return <AdminAnnouncements {...props} />;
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

