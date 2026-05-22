"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { User } from "../lib/schemas/auth";
import { authApi } from "../lib/api/auth";
import { ApiError } from "../lib/api/client";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  loginWithEmail: (email: string) => Promise<void>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchUser = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const u = await authApi.getMe();
      setUser(u);
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 401) {
        setUser(null); // Unauthenticated is an expected state
      } else {
        console.error("Auth hydration error:", err);
        setError(err instanceof Error ? err : new Error(String(err)));
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();

    const handleUnauthorized = () => {
      setUser(null);
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, [fetchUser]);

  const loginWithEmail = async (email: string) => {
    await authApi.loginWithEmail(email);
  };

  const verifyOtp = async (email: string, otp: string) => {
    await authApi.verifyOtp(email, otp);
    await fetchUser();
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      window.location.href = "/login"; // Force redirect on logout
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        error,
        loginWithEmail,
        verifyOtp,
        logout,
        refreshUser: fetchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
