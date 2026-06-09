'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from './AuthProvider';
import { Loader2 } from 'lucide-react';

export function AuthGuard({ children, requireRole }: { children: React.ReactNode, requireRole?: 'admin' | 'creator' | 'user' }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      } else if (requireRole && user.role !== requireRole) {
        router.push('/unauthorized'); // or redirect to home depending on role
      }
    }
  }, [user, isLoading, requireRole, router, pathname]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect in useEffect
  }

  if (requireRole && user.role !== requireRole) {
    return null; // Will redirect in useEffect
  }

  return <>{children}</>;
}
