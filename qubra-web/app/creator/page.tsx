'use client';

import React, { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';

const CreatorDashboard = dynamic(
  () => import('@/components/Creator/Pages/CreatorDashboard').then(mod => mod.CreatorDashboard),
  { loading: () => <LoadingSkeleton /> }
);
import { useCreatorOnboarding } from '@/features/creator/useCreatorOnboarding';
import { useRouter } from 'next/navigation';

export default function CreatorHomePage() {
  const { status, isLoading } = useCreatorOnboarding();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && status !== 'verified') {
      router.push('/creator/onboarding');
    }
  }, [status, isLoading, router]);

  if (isLoading || status !== 'verified') {
    return (
      <div className="flex h-[80vh] items-center justify-center text-gray-500 font-medium">
        Loading creator workspace...
      </div>
    );
  }

  return <CreatorDashboard />;
}
