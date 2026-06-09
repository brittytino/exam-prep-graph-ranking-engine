"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { User } from "../features/auth/authSchema";
import { authService } from "../features/auth/authService";
import { UnauthorizedError } from "../lib/effect/Errors";
import { Effect } from "effect";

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
      const u = await Effect.runPromise(
        authService.getMe().pipe(
          Effect.catchTags({
            UnauthorizedError: () => Effect.succeed(null),
            ApiRequestError: (err) => {
              console.warn("API is unreachable:", err.message);
              return Effect.succeed(null);
            }
          })
        )
      );
      setUser(u);
    } catch (err) {
      console.error("Auth hydration error:", err);
      setError(err instanceof Error ? err : new Error(String(err)));
      setUser(null);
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
    await Effect.runPromise(authService.loginWithEmail(email));
  };

  const verifyOtp = async (email: string, otp: string) => {
    await Effect.runPromise(authService.verifyOtp(email, otp));
    await fetchUser();
  };

  const logout = async () => {
    try {
      await Effect.runPromise(authService.logout());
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
