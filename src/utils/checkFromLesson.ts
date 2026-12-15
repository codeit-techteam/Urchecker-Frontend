import { getLessonById } from '@/data/lessons';

export type LessonCheck = {
  checkType: string;
  checkTitle: string;
  lessonTitle: string;
};

const LESSON_CHECK_TYPES: Record<string, string> = {
  'plot-ep01': 'soil_test',
  'plot-ep02': 'under_plot',
  'plot-ep03': 'design_safe',
  'plot-ep04': 'plot_levels',
  'plan-ep01': 'approvals',
  'plan-ep02': 'drawings',
  'plan-ep03': 'materials',
  'con-ep01': 'foundation',
  'con-ep02': 'frame',
  'con-ep03': 'waterproofing',
  'buy-ep01': 'documents',
  'buy-ep02': 'snag',
  'buy-ep03': 'structure',
  'built-ep01': 'cracks',
  'built-ep02': 'damp',
  'built-ep03': 'safety',
};

export function checkFromLesson(lessonId?: string | null): LessonCheck {
  const lesson = lessonId ? getLessonById(lessonId) : undefined;
  const checkType = (lessonId && LESSON_CHECK_TYPES[lessonId]) || 'soil_test';
  const episode = lesson?.episodeNumber ?? 1;
  const title = lesson?.title ?? 'Soil test';
  return {
    checkType,
    checkTitle: `${episode}. ${title}`,
    lessonTitle: title,
  };
}
