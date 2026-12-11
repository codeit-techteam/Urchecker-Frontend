import { Stack } from 'expo-router';
import { colors } from '@/theme';

export default function DiagnosisLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.brand.electric },
      }}
    />
  );
}