"use client";

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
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
import { AdminCreatorSubmissions } from '../pages/AdminCreatorSubmissions';
import { AdminAnalytics } from '../pages/AdminAnalytics';
import { AdminNotifications } from '../pages/AdminNotifications';
import { AdminNewsletter } from '../pages/AdminNewsletter';
import { AdminCreateAnnouncement } from '../pages/AdminCreateAnnouncement';
import { AdminAnnouncementsAnalytics } from '../pages/AdminAnnouncementsAnalytics';
import { AdminAnnouncementsHistory } from '../pages/AdminAnnouncementsHistory';
import { AdminAnnouncementsReview } from '../pages/AdminAnnouncementsReview';
import { AdminAnnouncementsSuccess } from '../pages/AdminAnnouncementsSuccess';
import { AdminPayments } from '../pages/AdminPayments';
import { AdminCoupons } from '../pages/AdminCoupons';
import { AdminCourses } from '../pages/AdminCourses';
import { AdminCategories } from '../pages/AdminCategories';
import { AdminMaterials } from '../pages/AdminMaterials';
import { AdminContent } from '../pages/AdminContent';
import { AdminPipeline } from '../pages/AdminPipeline';

const VALID_TABS = new Set([
  'dashboard', 'pipeline', 'users', 'tests', 'questions', 'edit-question', 'create-test',
  'attempts', 'test-analytics', 'reports', 'report-builder', 'schedule-reports',
  'report-detail', 'payments', 'payment-details', 'payment-invoice', 'coupons',
  'coupon-details', 'create-coupon', 'transactions', 'refunds', 'settings', 'roles',
  'logs', 'announcements', 'submissions', 'analytics', 'notifications', 'newsletter',
  'create-announcement', 'announcements-analytics', 'announcements-history',
  'announcements-review', 'announcements-success', 'courses', 'categories',
  'materials', 'content',
]);

interface AdminConsoleProps {
  /** Tab slug from URL path, e.g. "courses", "dashboard" */
  tab?: string;
}

export function AdminConsole({ tab }: AdminConsoleProps) {
  const router = useRouter();
  const pathname = usePathname();

  // Derive active tab: from prop (path segment) or fall back to 'dashboard'
  const activeTab = (tab && VALID_TABS.has(tab)) ? tab : 'dashboard';

  const setActiveTab = (newTab: string) => {
    router.push(`/admin/${newTab}`);
  };

  const renderContent = () => {
    const props = { setActiveTab };
    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard {...props} />;
      case 'pipeline':
        return <AdminPipeline />;
      case 'users':
        return <AdminUsersList />;
      case 'tests':
        return <AdminTestsList {...props} />;
      case 'questions':
        return <AdminQuestions {...props} />;
      case 'edit-question':
        return <AdminEditQuestion />;
      case 'create-test':
        return <AdminCreateTest />;
      case 'attempts':
        return <AdminTestAttempts />;
      case 'test-analytics':
        return <AdminTestAnalytics />;
      case 'reports':
        return <AdminReports />;
      case 'report-builder':
        return <AdminReportBuilder />;
      case 'schedule-reports':
        return <AdminScheduleReports />;
      case 'report-detail':
        return <AdminReportDetail />;
      case 'payments':
        return <AdminPayments />;
      case 'payment-details':
        return <AdminPaymentDetails />;
      case 'payment-invoice':
        return <AdminPaymentInvoice />;
      case 'coupons':
        return <AdminCoupons />;
      case 'coupon-details':
        return <AdminCouponDetails />;
      case 'create-coupon':
        return <AdminCreateCoupon />;
      case 'transactions':
        return <AdminTransactions />;
      case 'refunds':
        return <AdminRefunds />;
      case 'settings':
        return <AdminSettings />;
      case 'roles':
        return <AdminRolesPermissions />;
      case 'logs':
        return <AdminActivityLogs />;
      case 'announcements':
        return <AdminAnnouncements />;
      case 'submissions':
        return <AdminCreatorSubmissions />;
      case 'analytics':
        return <AdminAnalytics />;
      case 'notifications':
        return <AdminNotifications />;
      case 'newsletter':
        return <AdminNewsletter />;
      case 'create-announcement':
        return <AdminCreateAnnouncement />;
      case 'announcements-analytics':
        return <AdminAnnouncementsAnalytics />;
      case 'announcements-history':
        return <AdminAnnouncementsHistory />;
      case 'announcements-review':
        return <AdminAnnouncementsReview />;
      case 'announcements-success':
        return <AdminAnnouncementsSuccess />;
      case 'courses':
        return <AdminCourses />;
      case 'categories':
        return <AdminCategories />;
      case 'materials':
        return <AdminMaterials />;
      case 'content':
        return <AdminContent />;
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
