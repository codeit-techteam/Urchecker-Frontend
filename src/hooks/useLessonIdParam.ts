import { useLocalSearchParams } from 'expo-router';

function first(value: string | string[] | undefined): string | undefined {
  if (value == null) return undefined;
  return Array.isArray(value) ? value[0] : value;
}

/** Reads `lessonId` from the current diagnosis route query params. */
export function useLessonIdParam(): string | undefined {
  const { lessonId } = useLocalSearchParams<{ lessonId?: string | string[] }>();
  return first(lessonId);
}

export function lessonIdParams(lessonId?: string): { lessonId?: string } {
  return lessonId ? { lessonId } : {};
}