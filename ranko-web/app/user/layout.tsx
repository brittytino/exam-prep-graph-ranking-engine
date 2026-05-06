'use client';

import { UserLayout } from '@/components/User/Navbar/UserLayout';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <UserLayout>{children}</UserLayout>;
}
