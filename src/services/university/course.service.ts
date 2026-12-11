import { COURSES, UNIVERSITY_CATEGORIES } from '@/services/university/university.mock';
import type { Course, CourseCategory, CourseLevel } from '@/types';

export type CourseFilter = 'all' | CourseLevel | 'pdf';

export function getCategories(): CourseCategory[] {
  return UNIVERSITY_CATEGORIES;
}

export function getCategoryById(categoryId: string | undefined): CourseCategory | undefined {
  if (!categoryId || categoryId === 'all') return undefined;
  return UNIVERSITY_CATEGORIES.find((c) => c.id === categoryId);
}

export function getAllCourses(): Course[] {
  return COURSES;
}

export function getCourseById(courseId: string): Course | undefined {
  return COURSES.find((c) => c.id === courseId);
}

export function getCoursesByCategory(categoryId?: string): Course[] {
  if (!categoryId || categoryId === 'all') return COURSES;
  return COURSES.filter((c) => c.categoryId === categoryId);
}

export function filterCourses(courses: Course[], filter: CourseFilter): Course[] {
  if (filter === 'all') return courses;
  if (filter === 'pdf') return courses.filter((c) => c.hasPdf);
  return courses.filter((c) => c.level === filter);
}

export function getRecommendedNextCourse(courseId: string): Course | undefined {
  const course = getCourseById(courseId);
  if (!course?.recommendedNextCourseId) {
    const index = COURSES.findIndex((c) => c.id === courseId);
    return index >= 0 ? COURSES[index + 1] : undefined;
  }
  return getCourseById(course.recommendedNextCourseId);
}
