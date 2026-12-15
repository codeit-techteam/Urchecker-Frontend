import { ENV, APP_CONFIG } from '@/constants/config';
import { delay } from '@/utils/delay';
import { generateId } from '@/utils/format';
import type { AuthSession, UserProfile } from '@/types';
import { mockUser } from '@/mocks/user';
import { userIdForPhone } from '@/services/session/sessionVault';

/**
 * Auth service — mock-ready for Node.js backend integration.
 * Replace mock branches with apiClient calls when backend is available.
 */
export const authService = {
  async sendOtp(_phone: string, _countryCode = '+91'): Promise<{ requestId: string }> {
    if (ENV.useMockApi) {
      await delay(800);
      return { requestId: generateId('otp') };
    }
    throw new Error('Live auth API not configured');
  },

  async verifyOtp(
    phone: string,
    otp: string,
    _requestId?: string,
    countryCode = '+91',
  ): Promise<AuthSession> {
    if (ENV.useMockApi) {
      await delay(1000);
      if (otp !== APP_CONFIG.mockOtp) {
        throw new Error('Invalid OTP. Use 123456 for demo.');
      }
      const isDemoAccount =
        phone.replace(/\D/g, '').slice(-10) === mockUser.phone;
      const user: UserProfile = isDemoAccount
        ? { ...mockUser, phone }
        : {
            id: userIdForPhone(phone, countryCode),
            name: 'UrChecker Member',
            phone,
            countryCode,
            avatarInitials: 'UM',
            language: 'en',
            createdAt: new Date().toISOString(),
          };
      return {
        token: `mock_token_${user.id}_${generateId()}`,
        refreshToken: `mock_refresh_${generateId()}`,
        user,
        isAuthenticated: true,
      };
    }
    throw new Error('Live auth API not configured');
  },

  async logout(): Promise<void> {
    if (ENV.useMockApi) {
      await delay(300);
      return;
    }
  },
};
