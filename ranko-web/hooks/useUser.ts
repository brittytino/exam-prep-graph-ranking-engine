import { useState, useEffect } from 'react';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: string;
  locale: string | null;
  profilePictureUrl: string | null;
  streak: {
    currentStreak: number;
    bestStreak: number;
    lastActiveDate: string;
  } | null;
  targetExams: {
    id: string;
    code: string;
    name_ta: string;
    name_en: string;
  }[];
}

export function useUser() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch('/api/auth/me');
        if (!response.ok) {
          throw new Error('Failed to fetch user');
        }
        const data = await response.json();
        setUser(data.data); // Assuming ok() returns { success: true, data: ... }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }

    fetchUser();
  }, []);

  return { user, isLoading, error };
}
