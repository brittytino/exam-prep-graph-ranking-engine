import React from 'react';
import { redirect } from 'next/navigation';

// TODO: Replace with actual auth mechanism once configured
const checkAdminAuth = async () => {
  // Mock auth check
  const isAdmin = true;
  if (!isAdmin) {
    redirect('/login');
  }
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await checkAdminAuth();

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {children}
    </div>
  );
}
