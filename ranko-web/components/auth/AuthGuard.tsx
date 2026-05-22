"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "../../hooks/auth/useAuth";

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: string[];
  redirectUrl?: string;
}

export function AuthGuard({
  children,
  allowedRoles,
  redirectUrl = "/login",
}: AuthGuardProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push(`${redirectUrl}?redirect=${pathname}`);
      } else if (allowedRoles && !allowedRoles.includes(user.role)) {
        router.push("/unauthorized"); // or any fallback
      }
    }
  }, [user, isLoading, allowedRoles, redirectUrl, router, pathname]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || (allowedRoles && !allowedRoles.includes(user.role))) {
    return null;
  }

  return <>{children}</>;
}
