import { getAllCourses, getCourseById } from '@/services/university/course.service';
import { getFirstIncompleteLesson } from '@/services/university/lesson.service';
import type { Course, CourseProgressSnapshot, CourseStatus } from '@/types';

export function computeCoursePercent(
  courseId: string,
  completedLessonIds: string[],
): number {
  const course = getCourseById(courseId);
  if (!course || course.lessons.length === 0) return 0;
  const done = course.lessons.filter((l) => completedLessonIds.includes(l.id)).length;
  return Math.round((done / course.lessons.length) * 100);
}

export function resolveCourseStatus(
  percent: number,
  completedLessonIds: string[],
): CourseStatus {
  if (percent >= 100) return 'completed';
  if (completedLessonIds.length > 0 || percent > 0) return 'in_progress';
  return 'not_started';
}

export function buildCourseProgress(
  courseId: string,
  completedLessonIds: string[],
  completedAt?: string,
): CourseProgressSnapshot {
  const percent = computeCoursePercent(courseId, completedLessonIds);
  const current = getFirstIncompleteLesson(courseId, completedLessonIds);
  return {
    courseId,
    completedLessonIds,
    currentLessonId: current?.id ?? null,
    progressPercentage: percent,
    status: resolveCourseStatus(percent, completedLessonIds),
    completedAt: percent >= 100 ? completedAt ?? new Date().toISOString() : undefined,
  };
}

export function findContinueCourse(
  courses: Course[] = getAllCourses(),
  progressByCourse: Record<string, number>,
  completedCourseIds: string[],
  completedLessonIdsByCourse: Record<string, string[]>,
): Course | undefined {
  const inProgress = courses.find((course) => {
    if (completedCourseIds.includes(course.id)) return false;
    const percent = progressByCourse[course.id] ?? 0;
    const lessonDone = completedLessonIdsByCourse[course.id]?.length ?? 0;
    return percent > 0 || lessonDone > 0;
  });
  if (inProgress) return inProgress;

  return courses.find((course) => !completedCourseIds.includes(course.id));
}

export function overallCourseStats(
  totalCourses: number,
  completedCourseIds: string[],
): { completed: number; total: number; percent: number } {
  const completed = completedCourseIds.length;
  return {
    completed,
    total: totalCourses,
    percent: totalCourses === 0 ? 0 : Math.round((completed / totalCourses) * 100),
  };
}
