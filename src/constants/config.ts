export const APP_CONFIG = {
  name: 'UrChecker',
  tagline: 'For any checks related to design, building & Construction',
  character: 'Mr. Checker',
  supportEmail: 'support@urchecker.in',
  supportPhone: '+91 99999 99999',
  supportPhoneDisplay: '99999 99999',
  whatsappNumber: '919999999999',
  otpLength: 6,
  otpResendSeconds: 21,
  mockOtp: '123456',
  quoteSlaHours: '24–48',
} as const;

export const ENV = {
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://api.urchecker.example.com/v1',
  appEnv: process.env.EXPO_PUBLIC_APP_ENV ?? 'development',
  useMockApi: (process.env.EXPO_PUBLIC_USE_MOCK_API ?? 'true') === 'true',
  enablePayments: (process.env.EXPO_PUBLIC_ENABLE_PAYMENTS ?? 'false') === 'true',
  whatsappNumber:
    process.env.EXPO_PUBLIC_WHATSAPP_SUPPORT_NUMBER ?? APP_CONFIG.whatsappNumber,
  supportPhone: process.env.EXPO_PUBLIC_SUPPORT_PHONE ?? APP_CONFIG.supportPhone,
  appScheme: process.env.EXPO_PUBLIC_APP_SCHEME ?? 'urchecker',
} as const;
