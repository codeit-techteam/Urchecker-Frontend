import { getCourseById } from '@/services/university/course.service';
import type { CourseLesson } from '@/types';

export function getLesson(courseId: string, lessonId: string): CourseLesson | undefined {
  return getCourseById(courseId)?.lessons.find((l) => l.id === lessonId);
}

export function getLessonIndex(courseId: string, lessonId: string): number {
  const course = getCourseById(courseId);
  if (!course) return -1;
  return course.lessons.findIndex((l) => l.id === lessonId);
}

export function getNextLesson(
  courseId: string,
  lessonId: string,
): CourseLesson | undefined {
  const course = getCourseById(courseId);
  if (!course) return undefined;
  const index = course.lessons.findIndex((l) => l.id === lessonId);
  if (index < 0) return undefined;
  return course.lessons[index + 1];
}

export function getFirstIncompleteLesson(
  courseId: string,
  completedLessonIds: string[],
): CourseLesson | undefined {
  const course = getCourseById(courseId);
  if (!course) return undefined;
  const incomplete = course.lessons.find((l) => !completedLessonIds.includes(l.id));
  return incomplete ?? course.lessons[0];
}

export function getContinueTarget(
  courseId: string,
  completedLessonIds: string[],
): { courseId: string; lessonId: string } | null {
  const lesson = getFirstIncompleteLesson(courseId, completedLessonIds);
  if (!lesson) return null;
  return { courseId, lessonId: lesson.id };
}
