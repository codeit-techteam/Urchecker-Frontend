import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getSafeStorage } from '@/utils/safeStorage';
import {
  getAllCourses,
  getCourseById,
  type CourseFilter,
} from '@/services/university/course.service';
import { createCertificate } from '@/services/university/certificate.service';
import { computeCoursePercent } from '@/services/university/progress.service';
import type {
  CourseCertificate,
  DownloadedGuide,
  QuizAttemptResult,
  UniversityBadge,
  UniversityBadgeId,
} from '@/types';

type CourseFilterState = CourseFilter;

type UniversityState = {
  selectedCategoryId: string | null;
  selectedFilter: CourseFilterState;
  activeCourseId: string | null;
  activeLessonId: string | null;
  completedLessonIdsByCourse: Record<string, string[]>;
  courseProgressPercent: Record<string, number>;
  completedCourseIds: string[];
  quizResultsByLesson: Record<string, QuizAttemptResult>;
  certificatesByCourse: Record<string, CourseCertificate>;
  badges: UniversityBadge[];
  downloadedGuides: Record<string, DownloadedGuide>;
  recentGuideIds: string[];
  lastPlaybackByLesson: Record<string, number>;

  setSelectedCategory: (categoryId: string | null) => void;
  setSelectedFilter: (filter: CourseFilterState) => void;
  setActiveCourseLesson: (courseId: string, lessonId: string) => void;
  setPlaybackPosition: (lessonId: string, positionSec: number) => void;
  markLessonComplete: (courseId: string, lessonId: string) => void;
  isLessonComplete: (courseId: string, lessonId: string) => boolean;
  getCompletedLessonIds: (courseId: string) => string[];
  syncCourseProgress: (courseId: string) => number;
  setCourseProgress: (courseId: string, percent: number) => void;
  markCourseComplete: (courseId: string, customerName: string) => CourseCertificate | null;
  isCourseComplete: (courseId: string) => boolean;
  saveQuizResult: (result: QuizAttemptResult) => void;
  getQuizResult: (lessonId: string) => QuizAttemptResult | undefined;
  awardBadge: (id: UniversityBadgeId, title: string, description: string) => void;
  hasBadge: (id: UniversityBadgeId) => boolean;
  evaluateBadges: () => void;
  saveDownloadedGuide: (guide: DownloadedGuide) => void;
  rememberGuide: (guideId: string) => void;
  badgeCount: () => number;
};

function uniquePush(list: string[], value: string): string[] {
  return list.includes(value) ? list : [...list, value];
}

export const useUniversityStore = create<UniversityState>()(
  persist(
    (set, get) => ({
      selectedCategoryId: null,
      selectedFilter: 'all',
      activeCourseId: null,
      activeLessonId: null,
      completedLessonIdsByCourse: {},
      courseProgressPercent: {},
      completedCourseIds: [],
      quizResultsByLesson: {},
      certificatesByCourse: {},
      badges: [],
      downloadedGuides: {},
      recentGuideIds: [],
      lastPlaybackByLesson: {},

      setSelectedCategory: (categoryId) => set({ selectedCategoryId: categoryId }),

      setSelectedFilter: (filter) => set({ selectedFilter: filter }),

      setActiveCourseLesson: (courseId, lessonId) =>
        set({ activeCourseId: courseId, activeLessonId: lessonId }),

      setPlaybackPosition: (lessonId, positionSec) =>
        set((s) => ({
          lastPlaybackByLesson: {
            ...s.lastPlaybackByLesson,
            [lessonId]: Math.max(0, positionSec),
          },
        })),

      markLessonComplete: (courseId, lessonId) => {
        set((s) => {
          const existing = s.completedLessonIdsByCourse[courseId] ?? [];
          const nextLessons = uniquePush(existing, lessonId);
          return {
            completedLessonIdsByCourse: {
              ...s.completedLessonIdsByCourse,
              [courseId]: nextLessons,
            },
          };
        });
        get().syncCourseProgress(courseId);
        get().evaluateBadges();
      },

      isLessonComplete: (courseId, lessonId) =>
        (get().completedLessonIdsByCourse[courseId] ?? []).includes(lessonId),

      getCompletedLessonIds: (courseId) =>
        get().completedLessonIdsByCourse[courseId] ?? [],

      syncCourseProgress: (courseId) => {
        const completed = get().completedLessonIdsByCourse[courseId] ?? [];
        const percent = computeCoursePercent(courseId, completed);
        set((s) => ({
          courseProgressPercent: {
            ...s.courseProgressPercent,
            [courseId]: percent,
          },
        }));
        return percent;
      },

      setCourseProgress: (courseId, percent) => {
        const clamped = Math.max(0, Math.min(100, Math.round(percent)));
        set((s) => ({
          courseProgressPercent: { ...s.courseProgressPercent, [courseId]: clamped },
        }));
      },

      markCourseComplete: (courseId, customerName) => {
        const course = getCourseById(courseId);
        if (!course) return null;

        const existing = get().certificatesByCourse[courseId];
        if (existing && get().completedCourseIds.includes(courseId)) {
          return existing;
        }

        const lessonIds = course.lessons.map((l) => l.id);
        set((s) => ({
          completedLessonIdsByCourse: {
            ...s.completedLessonIdsByCourse,
            [courseId]: lessonIds,
          },
          completedCourseIds: uniquePush(s.completedCourseIds, courseId),
          courseProgressPercent: { ...s.courseProgressPercent, [courseId]: 100 },
        }));

        const cert =
          existing ??
          createCertificate({
            courseId,
            customerName: customerName.trim() || 'UrChecker learner',
          });

        if (cert) {
          set((s) => ({
            certificatesByCourse: { ...s.certificatesByCourse, [courseId]: cert },
          }));
        }

        get().evaluateBadges();
        return cert;
      },

      isCourseComplete: (courseId) => get().completedCourseIds.includes(courseId),

      saveQuizResult: (result) => {
        set((s) => ({
          quizResultsByLesson: {
            ...s.quizResultsByLesson,
            [result.lessonId]: result,
          },
        }));
        if (result.passed) {
          get().markLessonComplete(result.courseId, result.lessonId);
        }
      },

      getQuizResult: (lessonId) => get().quizResultsByLesson[lessonId],

      awardBadge: (id, title, description) => {
        if (get().hasBadge(id)) return;
        const badge: UniversityBadge = {
          id,
          title,
          description,
          earnedAt: new Date().toISOString(),
        };
        set((s) => ({ badges: [...s.badges, badge] }));
      },

      hasBadge: (id) => get().badges.some((b) => b.id === id),

      evaluateBadges: () => {
        const state = get();
        const completedCourses = state.completedCourseIds.length;
        const completedLessons = Object.values(state.completedLessonIdsByCourse).reduce(
          (sum, ids) => sum + ids.length,
          0,
        );

        if (completedCourses >= 1) {
          state.awardBadge(
            'first-course',
            'First Course Completed',
            'Finished your first UrChecker University course.',
          );
        }
        if (state.completedCourseIds.includes('course-soil')) {
          state.awardBadge(
            'soil-basics',
            'Soil Basics Completed',
            'Completed Soil and Foundations.',
          );
        }
        if (completedCourses >= 2) {
          state.awardBadge(
            'learning-explorer',
            'Learning Explorer',
            'Completed two or more courses.',
          );
        }
        if (completedLessons >= 5) {
          state.awardBadge(
            'five-lessons',
            'Five Lessons Completed',
            'Finished five University lessons.',
          );
        }
        if (Object.keys(state.downloadedGuides).length >= 1) {
          state.awardBadge(
            'guide-downloader',
            'Guide Downloader',
            'Downloaded a free PDF guide.',
          );
        }
      },

      saveDownloadedGuide: (guide) => {
        set((s) => ({
          downloadedGuides: { ...s.downloadedGuides, [guide.guideId]: guide },
          recentGuideIds: [guide.guideId, ...s.recentGuideIds.filter((id) => id !== guide.guideId)].slice(
            0,
            10,
          ),
        }));
        get().evaluateBadges();
      },

      rememberGuide: (guideId) =>
        set((s) => ({
          recentGuideIds: [guideId, ...s.recentGuideIds.filter((id) => id !== guideId)].slice(0, 10),
        })),

      badgeCount: () => get().badges.length,
    }),
    {
      name: 'urchecker-university',
      storage: createJSONStorage(() => getSafeStorage()),
      partialize: (s) => ({
        selectedCategoryId: s.selectedCategoryId,
        selectedFilter: s.selectedFilter,
        activeCourseId: s.activeCourseId,
        activeLessonId: s.activeLessonId,
        completedLessonIdsByCourse: s.completedLessonIdsByCourse,
        courseProgressPercent: s.courseProgressPercent,
        completedCourseIds: s.completedCourseIds,
        quizResultsByLesson: s.quizResultsByLesson,
        certificatesByCourse: s.certificatesByCourse,
        badges: s.badges,
        downloadedGuides: s.downloadedGuides,
        recentGuideIds: s.recentGuideIds,
        lastPlaybackByLesson: s.lastPlaybackByLesson,
      }),
      version: 2,
      migrate: (persisted) => {
        const state = (persisted ?? {}) as Partial<UniversityState>;
        // Drop seeded demo progress from v1 so progress is computed from real completions.
        return {
          ...state,
          courseProgressPercent: state.courseProgressPercent ?? {},
          completedCourseIds: state.completedCourseIds ?? [],
          completedLessonIdsByCourse: state.completedLessonIdsByCourse ?? {},
          badges: state.badges ?? [],
          certificatesByCourse: state.certificatesByCourse ?? {},
          quizResultsByLesson: state.quizResultsByLesson ?? {},
          downloadedGuides: state.downloadedGuides ?? {},
          recentGuideIds: state.recentGuideIds ?? [],
          lastPlaybackByLesson: state.lastPlaybackByLesson ?? {},
          selectedFilter: state.selectedFilter ?? 'all',
        };
      },
    },
  ),
);

export function getUniversityDashboardStats() {
  const state = useUniversityStore.getState();
  const total = getAllCourses().length;
  const completed = state.completedCourseIds.length;
  return {
    totalCourses: total,
    completedCourses: completed,
    badgeCount: state.badges.length,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}
