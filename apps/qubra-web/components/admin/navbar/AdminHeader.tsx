'use client';

import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface AdminHeaderProps {
  title: string;
  breadcrumbs?: string[];
}

/**
 * Lightweight page-level header — shows only breadcrumbs.
 * The main navbar (AdminTopNav) handles search, notifications, and profile.
 * This component is kept for backwards-compatibility if any page needs it.
 */
export function AdminHeader({ title, breadcrumbs }: AdminHeaderProps) {
  const router = useRouter();

  if (!breadcrumbs || breadcrumbs.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5 px-1 py-0.5 mb-1">
      <button
        onClick={() => router.push('/admin/dashboard')}
        className="p-1 rounded-md text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
        title="Dashboard"
      >
        <Home size={13} />
      </button>
      {breadcrumbs.map((crumb, i) => {
        const isLast = i === breadcrumbs.length - 1;
        return (
          <React.Fragment key={i}>
            <ChevronRight size={12} className="text-gray-300" />
            <span
              className={`text-xs transition-colors ${
                isLast
                  ? 'font-semibold text-gray-900'
                  : 'text-gray-400 hover:text-blue-600 cursor-pointer font-medium'
              }`}
              onClick={() => !isLast && i === 0 && router.push('/admin/dashboard')}
            >
              {crumb}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
}
