import { Stack } from 'expo-router';

export default function CoursesLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]/index" />
      <Stack.Screen name="[id]/lesson/[lessonId]" />
      <Stack.Screen name="[id]/quiz" />
      <Stack.Screen name="guides/[guideId]" />
    </Stack>
  );
}