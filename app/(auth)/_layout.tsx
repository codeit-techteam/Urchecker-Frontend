import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { colors } from '@/theme';
import { useAuthStore } from '@/store';

export default function AuthLayout() {
  const router = useRouter();
  const segments = useSegments();
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const otpPurpose = useAuthStore((s) => s.otpPurpose);

  useEffect(() => {
    if (!isHydrated || !isAuthenticated) return;
    const screen = segments[segments.length - 1];
    const isChangePhoneFlow = screen === 'change-phone' || otpPurpose === 'change_phone';
    if (isChangePhoneFlow) return;
    router.replace('/(tabs)/profile');
  }, [isAuthenticated, isHydrated, otpPurpose, router, segments]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.brand.electric },
        animation: 'slide_from_right',
      }}
    />
  );
}
