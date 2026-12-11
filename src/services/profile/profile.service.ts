import { ENV, APP_CONFIG } from '@/constants/config';
import { delay } from '@/utils/delay';
import { generateId } from '@/utils/format';
import type { UserProfile } from '@/types';

/**
 * Profile service — mock-ready for backend account APIs.
 * Never claims remote deletion succeeded unless the API confirms it.
 */
export const profileService = {
  async updateProfile(
    current: UserProfile,
    patch: Partial<Pick<UserProfile, 'name' | 'email' | 'avatarInitials' | 'language'>>,
  ): Promise<UserProfile> {
    if (ENV.useMockApi) {
      await delay(600);
      const name = patch.name?.trim() || current.name;
      const initials =
        patch.avatarInitials ||
        name
          .split(' ')
          .filter(Boolean)
          .map((p) => p[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();
      return {
        ...current,
        ...patch,
        name,
        avatarInitials: initials,
      };
    }
    throw new Error('Live profile API not configured');
  },

  async requestPhoneChange(newPhone: string, _countryCode = '+91'): Promise<{ requestId: string }> {
    if (ENV.useMockApi) {
      await delay(700);
      return { requestId: generateId('phone_otp') };
    }
    throw new Error('Live phone-change API not configured');
  },

  async confirmPhoneChange(
    current: UserProfile,
    newPhone: string,
    otp: string,
    countryCode = '+91',
  ): Promise<UserProfile> {
    if (ENV.useMockApi) {
      await delay(900);
      if (otp !== APP_CONFIG.mockOtp) {
        throw new Error('Invalid OTP. Use 123456 for demo.');
      }
      return {
        ...current,
        phone: newPhone,
        countryCode,
      };
    }
    throw new Error('Live phone-change API not configured');
  },

  /**
   * Mock adapter: simulates account deletion acceptance.
   * Live mode must call a real DELETE endpoint before clearing the session.
   */
  async deleteAccount(_userId: string): Promise<{ deleted: boolean; mode: 'mock' | 'live' }> {
    if (ENV.useMockApi) {
      await delay(1000);
      return { deleted: true, mode: 'mock' };
    }
    throw new Error('Account deletion is not available yet. Contact support.');
  },
};
