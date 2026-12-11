import { APP_CONFIG } from '@/constants/config';
import { delay } from '@/utils/delay';

export type OtpSendResult = {
  requestId: string;
  /** Demo only — SMS is not actually sent in the frontend mock. */
  mocked: true;
  expiresInSeconds: number;
};

export type OtpVerifyResult = {
  verified: boolean;
  message: string;
};

/**
 * Frontend mock OTP service.
 * Uses APP_CONFIG.mockOtp for development. Never display that code in the UI.
 * Future: MSG91 / Twilio / backend auth.
 */
export const otpService = {
  async sendOtp(mobile: string): Promise<OtpSendResult> {
    await delay(400);
    const digits = mobile.replace(/\D/g, '');
    if (digits.length < 10) {
      throw new Error('Enter a valid mobile number before requesting OTP.');
    }
    return {
      requestId: `otp_${Date.now()}`,
      mocked: true,
      expiresInSeconds: APP_CONFIG.otpResendSeconds,
    };
  },

  async resendOtp(mobile: string): Promise<OtpSendResult> {
    return this.sendOtp(mobile);
  },

  async verifyOtp(otp: string): Promise<OtpVerifyResult> {
    await delay(350);
    const cleaned = otp.replace(/\D/g, '');
    if (cleaned.length !== APP_CONFIG.otpLength) {
      return {
        verified: false,
        message: `Enter the ${APP_CONFIG.otpLength}-digit verification code.`,
      };
    }
    if (cleaned !== APP_CONFIG.mockOtp) {
      return {
        verified: false,
        message: 'That code looks incorrect. Please try again.',
      };
    }
    return {
      verified: true,
      message: 'Number verified (mock).',
    };
  },
};
