import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getSafeStorage } from '@/utils/safeStorage';
import { authService } from '@/services/auth/authService';
import { profileService } from '@/services/profile/profile.service';
import { configureApiClient } from '@/services/api/client';
import {
  deleteUserSession,
  loadProfile,
  moveProfilePhone,
  saveProfile,
  sessionKeyForUser,
  switchSession,
  GUEST_SESSION_KEY,
} from '@/services/session/sessionVault';
import type { UserProfile } from '@/types';

type OtpPurpose = 'login' | 'change_phone';

type AuthState = {
  token: string | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  hasOnboarded: boolean;
  otpRequestId: string | null;
  pendingPhone: string | null;
  pendingCountryCode: string;
  otpPurpose: OtpPurpose;
  isLoading: boolean;
  error: string | null;
  setHydrated: () => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  sendOtp: (phone: string, countryCode?: string) => Promise<void>;
  verifyOtp: (otp: string) => Promise<boolean>;
  startPhoneChange: (phone: string, countryCode?: string) => Promise<void>;
  verifyPhoneChange: (otp: string) => Promise<boolean>;
  saveProfile: (
    patch: Partial<Pick<UserProfile, 'name' | 'email' | 'language'>>,
  ) => Promise<boolean>;
  updateProfile: (patch: Partial<UserProfile>) => void;
  deleteAccount: () => Promise<{ ok: boolean; message: string }>;
  logout: () => Promise<void>;
  clearError: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => {
      configureApiClient({
        getToken: () => get().token,
        onUnauthorized: () => {
          const user = get().user;
          set({ token: null, user: null, isAuthenticated: false });
          void (async () => {
            if (user) await saveProfile(user);
            await switchSession(GUEST_SESSION_KEY);
          })();
        },
      });

      return {
        token: null,
        user: null,
        isAuthenticated: false,
        isHydrated: false,
        hasOnboarded: false,
        otpRequestId: null,
        pendingPhone: null,
        pendingCountryCode: '+91',
        otpPurpose: 'login',
        isLoading: false,
        error: null,

        setHydrated: () => set({ isHydrated: true }),
        completeOnboarding: () => set({ hasOnboarded: true }),
        resetOnboarding: () => set({ hasOnboarded: false }),

        sendOtp: async (phone, countryCode = '+91') => {
          set({
            isLoading: true,
            error: null,
            pendingPhone: phone,
            pendingCountryCode: countryCode,
            otpPurpose: 'login',
          });
          try {
            const { requestId } = await authService.sendOtp(phone, countryCode);
            set({ otpRequestId: requestId, isLoading: false });
          } catch (e) {
            set({
              isLoading: false,
              error: e instanceof Error ? e.message : 'Failed to send OTP',
            });
            throw e;
          }
        },

        verifyOtp: async (otp) => {
          const phone = get().pendingPhone;
          if (!phone) {
            set({ error: 'Phone number missing. Please go back.' });
            return false;
          }
          set({ isLoading: true, error: null });
          try {
            const session = await authService.verifyOtp(
              phone,
              otp,
              get().otpRequestId || undefined,
              get().pendingCountryCode,
            );
            const countryCode = get().pendingCountryCode;
            const saved = await loadProfile(phone, countryCode);
            const displayName =
              saved?.name?.trim() || session.user.name?.trim() || 'UrChecker Member';
            const user: UserProfile = {
              id: saved?.id || session.user.id,
              name: displayName,
              phone,
              countryCode,
              email: saved?.email ?? session.user.email,
              avatarInitials:
                saved?.avatarInitials ||
                displayName
                  .split(' ')
                  .filter(Boolean)
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase(),
              language: saved?.language ?? session.user.language ?? 'en',
              createdAt: saved?.createdAt || session.user.createdAt || new Date().toISOString(),
            };
            await saveProfile(user);
            await switchSession(sessionKeyForUser(user.id), { claimGuest: true });
            set({
              token: session.token,
              user,
              isAuthenticated: true,
              isLoading: false,
              otpRequestId: null,
              otpPurpose: 'login',
            });
            return true;
          } catch (e) {
            set({
              isLoading: false,
              error: e instanceof Error ? e.message : 'OTP verification failed',
            });
            return false;
          }
        },

        startPhoneChange: async (phone, countryCode = '+91') => {
          if (!get().user) {
            set({ error: 'Sign in required to change mobile number.' });
            throw new Error('Sign in required');
          }
          set({
            isLoading: true,
            error: null,
            pendingPhone: phone,
            pendingCountryCode: countryCode,
            otpPurpose: 'change_phone',
          });
          try {
            const { requestId } = await profileService.requestPhoneChange(phone, countryCode);
            set({ otpRequestId: requestId, isLoading: false });
          } catch (e) {
            set({
              isLoading: false,
              error: e instanceof Error ? e.message : 'Failed to send OTP',
            });
            throw e;
          }
        },

        verifyPhoneChange: async (otp) => {
          const user = get().user;
          const phone = get().pendingPhone;
          if (!user || !phone) {
            set({ error: 'Phone number missing. Please go back.' });
            return false;
          }
          set({ isLoading: true, error: null });
          try {
            const updated = await profileService.confirmPhoneChange(
              user,
              phone,
              otp,
              get().pendingCountryCode,
            );
            await moveProfilePhone(user, phone, get().pendingCountryCode);
            set({
              user: updated,
              isLoading: false,
              otpRequestId: null,
              pendingPhone: null,
              otpPurpose: 'login',
            });
            return true;
          } catch (e) {
            set({
              isLoading: false,
              error: e instanceof Error ? e.message : 'OTP verification failed',
            });
            return false;
          }
        },

        saveProfile: async (patch) => {
          const user = get().user;
          if (!user) return false;
          set({ isLoading: true, error: null });
          try {
            const updated = await profileService.updateProfile(user, patch);
            await saveProfile(updated);
            set({ user: updated, isLoading: false });
            return true;
          } catch (e) {
            set({
              isLoading: false,
              error: e instanceof Error ? e.message : 'Could not save profile',
            });
            return false;
          }
        },

        updateProfile: (patch) => {
          const user = get().user;
          if (!user) return;
          const next = { ...user, ...patch };
          if (patch.name) {
            next.avatarInitials = patch.name
              .split(' ')
              .filter(Boolean)
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();
          }
          set({ user: next });
          void saveProfile(next);
        },

        deleteAccount: async () => {
          const user = get().user;
          if (!user) {
            return { ok: false, message: 'No signed-in account.' };
          }
          set({ isLoading: true, error: null });
          try {
            const result = await profileService.deleteAccount(user.id);
            if (!result.deleted) {
              set({ isLoading: false });
              return { ok: false, message: 'Account deletion was not confirmed by the server.' };
            }
            await authService.logout();
            await deleteUserSession(user);
            set({
              token: null,
              user: null,
              isAuthenticated: false,
              pendingPhone: null,
              otpRequestId: null,
              isLoading: false,
            });
            const message =
              result.mode === 'mock'
                ? 'Demo account cleared on this device. Remote deletion is not configured yet.'
                : 'Your account has been deleted.';
            return { ok: true, message };
          } catch (e) {
            const message = e instanceof Error ? e.message : 'Account deletion failed';
            set({ isLoading: false, error: message });
            return { ok: false, message };
          }
        },

        logout: async () => {
          const current = get().user;
          set({ isLoading: true });
          try {
            if (current) await saveProfile(current);
            await authService.logout();
          } finally {
            await switchSession(GUEST_SESSION_KEY);
            set({
              token: null,
              user: null,
              isAuthenticated: false,
              pendingPhone: null,
              otpRequestId: null,
              otpPurpose: 'login',
              isLoading: false,
              error: null,
            });
          }
        },

        clearError: () => set({ error: null }),
      };
    },
    {
      name: 'urchecker-auth',
      storage: createJSONStorage(() => getSafeStorage()),
      partialize: (s) => ({
        token: s.token,
        user: s.user,
        isAuthenticated: s.isAuthenticated,
        hasOnboarded: s.hasOnboarded,
      }),
      onRehydrateStorage: () => (_state, error) => {
        // Always mark hydrated — even on storage errors — so the entry
        // spinner cannot hang forever. Use getState() because the
        // rehydrate callback may not include action methods.
        if (error) {
          console.warn('[auth] persist rehydrate failed', error);
        }
        useAuthStore.getState().setHydrated();
      },
    },
  ),
);

// Safety net: if AsyncStorage never resolves (Expo Go quirks), unblock UI.
if (typeof setTimeout !== 'undefined') {
  setTimeout(() => {
    if (!useAuthStore.getState().isHydrated) {
      useAuthStore.getState().setHydrated();
    }
  }, 2500);
}
