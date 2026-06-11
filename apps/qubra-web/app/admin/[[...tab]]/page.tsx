import React from 'react';
import { AdminConsole } from '@/components/admin/Admin-Console/AdminConsole';

export default async function AdminDashboard({ params }: { params: Promise<{ tab?: string[] }> }) {
  const resolvedParams = await params;
  const tab = resolvedParams.tab?.[0] || 'dashboard';
  return <AdminConsole tab={tab} />;
}
