export type UserRole = 'student' | 'creator' | 'admin';

export interface UserSessionPayload {
  sub: string;
  email: string;
  role: UserRole;
  jti: string; // JWT ID for revocation
  onboardingCompleted: boolean;
}

export interface SyncUserOpts {
  fullName?: string | null;
  googleSub?: string | null;
  profilePictureUrl?: string | null;
  targetExamIds?: readonly string[];
}

export interface AuthUser {
  id: string;
  email: string;
  role: string;
  onboardingCompleted: boolean;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}
