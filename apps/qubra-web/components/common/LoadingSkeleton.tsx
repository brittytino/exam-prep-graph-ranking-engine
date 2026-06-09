import React from 'react';

export function LoadingSkeleton({ className = "h-40 w-full" }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-gray-100 rounded-2xl ${className}`}></div>
  );
}
