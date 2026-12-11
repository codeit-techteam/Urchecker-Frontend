import { getLesson } from '@/services/university/lesson.service';
import type { QuizAttemptResult, QuizQuestion } from '@/types';

export function getQuizQuestions(
  courseId: string,
  lessonId: string,
): QuizQuestion[] {
  return getLesson(courseId, lessonId)?.quiz ?? [];
}

export function getPassingScore(courseId: string, lessonId: string): number {
  return getLesson(courseId, lessonId)?.quizPassingScore ?? 67;
}

export function scoreQuiz(params: {
  courseId: string;
  lessonId: string;
  answers: Record<string, string>;
}): QuizAttemptResult {
  const questions = getQuizQuestions(params.courseId, params.lessonId);
  const correctCount = questions.reduce((count, question) => {
    const selected = params.answers[question.id];
    const correct = question.options.find((o) => o.isCorrect)?.id;
    return selected && selected === correct ? count + 1 : count;
  }, 0);
  const totalQuestions = questions.length;
  const percentage =
    totalQuestions === 0 ? 0 : Math.round((correctCount / totalQuestions) * 100);
  const passingScore = getPassingScore(params.courseId, params.lessonId);
  const passed = percentage >= passingScore;

  return {
    quizId: `${params.lessonId}-quiz`,
    lessonId: params.lessonId,
    courseId: params.courseId,
    correctCount,
    totalQuestions,
    percentage,
    passed,
    answers: params.answers,
    completedAt: new Date().toISOString(),
  };
}
