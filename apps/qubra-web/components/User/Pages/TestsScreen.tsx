'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const TestsScreenClient = dynamic(() => import('./TestsScreenClient').then(m => m.TestsScreenClient), { ssr: false });

export function TestsScreen() {
  return (
    <div>
      <TestsScreenClient />
    </div>
  );
}
