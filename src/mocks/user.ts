import type { UserProfile } from '@/types';

export const mockUser: UserProfile = {
  id: 'user_demo',
  name: 'Rohan Verma',
  phone: '9876543210',
  countryCode: '+91',
  email: 'rohan@example.com',
  avatarInitials: 'RV',
  language: 'en',
  createdAt: new Date().toISOString(),
};
