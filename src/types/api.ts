import type { UserProfile } from './user';

export type AuthSession = {
  token: string;
  refreshToken?: string;
  user: UserProfile;
  isAuthenticated: boolean;
};

export type ApiError = {
  message: string;
  code?: string;
  status?: number;
};
