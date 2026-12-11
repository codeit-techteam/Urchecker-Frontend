import { Stack } from 'expo-router';
import { colors } from '@/theme';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.brand.electric },
        animation: 'slide_from_right',
        gestureEnabled: false,
      }}
    />
  );
}