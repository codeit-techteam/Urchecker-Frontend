import { Stack } from 'expo-router';

export default function CallbacksLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="book" />
      <Stack.Screen name="[id]" />
    </Stack>
  );
}