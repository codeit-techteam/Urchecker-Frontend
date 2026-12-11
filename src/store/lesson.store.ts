import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getSafeStorage } from '@/utils/safeStorage';
import type { LessonProgress } from '@/types';

type SelectedAnswer = 'yes' | 'no' | 'skip' | null;

type LessonState = {
  progressByLesson: Record<string, LessonProgress>;
  activeLessonId: string | null;
  currentSlide: number;
  videoProgress: number;
  isVideoCompleted: boolean;
  selectedAnswers: Record<string, SelectedAnswer>;

  setActiveLesson: (id: string | null) => void;
  setCurrentSlide: (slide: number) => void;
  setVideoProgress: (progress: number) => void;
  updateProgress: (lessonId: string, progress: number) => void;
  completeLesson: (lessonId: string, hasDoneCheck?: boolean | null) => void;
  setSelectedAnswer: (lessonId: string, answer: SelectedAnswer) => void;
  getProgress: (lessonId: string) => LessonProgress | undefined;
  completedCount: (lessonIds: string[]) => number;
  completedLessonIds: (lessonIds: string[]) => string[];
  getLessonProgressPct: (lessonIds: string[]) => number;
};

export const useLessonStore = create<LessonState>()(
  persist(
    (set, get) => ({
      progressByLesson: {},
      activeLessonId: null,
      currentSlide: 0,
      videoProgress: 0,
      isVideoCompleted: false,
      selectedAnswers: {},

      setActiveLesson: (id) => set({ activeLessonId: id }),

      setCurrentSlide: (slide) => set({ currentSlide: Math.max(0, slide) }),

      setVideoProgress: (progress) =>
        set({
          videoProgress: progress,
          isVideoCompleted: progress >= 0.95,
        }),

      updateProgress: (lessonId, progress) => {
        set((s) => ({
          progressByLesson: {
            ...s.progressByLesson,
            [lessonId]: {
              lessonId,
              progress,
              isCompleted: s.progressByLesson[lessonId]?.isCompleted ?? false,
              hasSoilTest: s.progressByLesson[lessonId]?.hasSoilTest ?? null,
              completedAt: s.progressByLesson[lessonId]?.completedAt,
            },
          },
          videoProgress: progress,
          isVideoCompleted: progress >= 0.95,
        }));
      },

      completeLesson: (lessonId, hasDoneCheck = null) => {
        set((s) => ({
          progressByLesson: {
            ...s.progressByLesson,
            [lessonId]: {
              lessonId,
              progress: 1,
              isCompleted: true,
              hasSoilTest:
                hasDoneCheck !== undefined
                  ? hasDoneCheck
                  : (s.progressByLesson[lessonId]?.hasSoilTest ?? null),
              completedAt: new Date().toISOString(),
            },
          },
          isVideoCompleted: true,
          videoProgress: 1,
        }));
      },

      setSelectedAnswer: (lessonId, answer) => {
        set((s) => ({
          selectedAnswers: {
            ...s.selectedAnswers,
            [lessonId]: answer,
          },
          progressByLesson: {
            ...s.progressByLesson,
            [lessonId]: {
              lessonId,
              progress: s.progressByLesson[lessonId]?.progress ?? 1,
              isCompleted: true,
              hasSoilTest: answer === 'yes' ? true : answer === 'no' ? false : null,
              completedAt:
                s.progressByLesson[lessonId]?.completedAt ?? new Date().toISOString(),
            },
          },
        }));
      },

      getProgress: (lessonId) => get().progressByLesson[lessonId],

      completedCount: (lessonIds) =>
        lessonIds.filter((id) => get().progressByLesson[id]?.isCompleted).length,

      completedLessonIds: (lessonIds) =>
        lessonIds.filter((id) => get().progressByLesson[id]?.isCompleted),

      getLessonProgressPct: (lessonIds) => {
        if (lessonIds.length === 0) return 0;
        return Math.round((get().completedCount(lessonIds) / lessonIds.length) * 100);
      },
    }),
    {
      name: 'urchecker-lessons',
      storage: createJSONStorage(() => getSafeStorage()),
      partialize: (state) => ({
        progressByLesson: state.progressByLesson,
        activeLessonId: state.activeLessonId,
        selectedAnswers: state.selectedAnswers,
      }),
    },
  ),
);
