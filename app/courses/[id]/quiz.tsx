import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/icons';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { MrCheckerSpeechBubble } from '@/components/university/MrCheckerSpeechBubble';
import { YellowHighlight } from '@/components/speech-bubbles/YellowHighlight';
import { getCourseById } from '@/services/university/course.service';
import { getNextLesson } from '@/services/university/lesson.service';
import { scoreQuiz } from '@/services/university/quiz.service';
import { useUniversityStore } from '@/store';
import { colors, fontFamilies, radius, spacing } from '@/theme';

export default function QuizScreen() {
  const router = useRouter();
  const { id, lessonId } = useLocalSearchParams<{ id: string; lessonId?: string }>();
  const saveQuizResult = useUniversityStore((s) => s.saveQuizResult);
  const syncCourseProgress = useUniversityStore((s) => s.syncCourseProgress);
  const setActiveCourseLesson = useUniversityStore((s) => s.setActiveCourseLesson);
  const getCompletedLessonIds = useUniversityStore((s) => s.getCompletedLessonIds);

  const course = getCourseById(id);
  const lesson =
    course?.lessons.find((l) => l.id === lessonId) ??
    course?.lessons.find((l) => (l.quiz?.length ?? 0) > 0);
  const questions = lesson?.quiz ?? [];

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof scoreQuiz> | null>(null);

  const question = questions[index];
  const total = questions.length;

  const progressSegments = useMemo(
    () => Array.from({ length: total }, (_, i) => i <= index || finished),
    [total, index, finished],
  );

  if (!course || !lesson || (!question && !finished)) {
    return null;
  }

  const onPick = (optionId: string) => {
    if (checked || finished) return;
    setSelected(optionId);
    setChecked(true);
    setAnswers((prev) => ({ ...prev, [question.id]: optionId }));
  };

  const finishQuiz = (finalAnswers: Record<string, string>) => {
    const scored = scoreQuiz({
      courseId: course.id,
      lessonId: lesson.id,
      answers: finalAnswers,
    });
    setResult(scored);
    setFinished(true);
    saveQuizResult(scored);
    syncCourseProgress(course.id);
  };

  const onNext = () => {
    if (!checked && !finished) return;

    const isLast = index >= total - 1;
    if (!isLast) {
      setIndex((i) => i + 1);
      setSelected(null);
      setChecked(false);
      return;
    }

    const finalAnswers =
      selected && question
        ? { ...answers, [question.id]: selected }
        : answers;
    finishQuiz(finalAnswers);
  };

  const continueAfterPass = () => {
    const percent = syncCourseProgress(course.id);
    const completed = getCompletedLessonIds(course.id);
    const next = getNextLesson(course.id, lesson.id);
    const allDone = completed.length >= course.lessons.length || percent >= 100;

    if (allDone) {
      router.replace(`/certificates/${course.id}`);
      return;
    }
    if (next) {
      setActiveCourseLesson(course.id, next.id);
      router.replace(`/courses/${course.id}/lesson/${next.id}`);
      return;
    }
    router.replace(`/certificates/${course.id}`);
  };

  const retryQuiz = () => {
    setIndex(0);
    setSelected(null);
    setChecked(false);
    setAnswers({});
    setFinished(false);
    setResult(null);
  };

  if (finished && result) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.inner}>
          <BlueStackHeader title="Checkpoint" badge="Results" fallbackHref="/(tabs)/university" />
          <MrCheckerSpeechBubble
            text={
              result.passed
                ? 'Nice work! You passed this checkpoint.'
                : 'Almost there. Review the lesson and try again.'
            }
            expression={result.passed ? 'celebration' : 'thinking'}
            size={72}
          />
          <View style={styles.resultCard}>
            <YellowHighlight text={result.passed ? 'Boom!' : 'Try again'} />
            <Text style={styles.resultScore}>
              {result.correctCount} of {result.totalQuestions} correct · {result.percentage}%
            </Text>
            <Text style={styles.resultCopy}>
              {result.passed
                ? 'You cleared the checkpoint. Continue when you are ready.'
                : `You need ${lesson.quizPassingScore ?? 67}% to pass. Retry when ready.`}
            </Text>
          </View>
          {result.passed ? (
            <PrimaryButton title="CONTINUE →" onPress={continueAfterPass} style={styles.cta} />
          ) : (
            <PrimaryButton title="RETRY CHECKPOINT" onPress={retryQuiz} style={styles.cta} />
          )}
        </View>
      </SafeAreaView>
    );
  }

  const correctId = question.options.find((o) => o.isCorrect)?.id;
  const isCorrect = selected === correctId;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
        <BlueStackHeader
          title="Checkpoint"
          badge={`Question ${index + 1} of ${total}`}
          fallbackHref="/(tabs)/university"
        />

        <View style={styles.segments}>
          {progressSegments.map((filled, i) => (
            <View key={i} style={[styles.segment, filled && styles.segmentOn]} />
          ))}
        </View>

        <MrCheckerSpeechBubble
          text="Quick check! Pick one answer."
          expression="thinking"
          size={72}
          style={styles.prompt}
        />

        <View style={styles.questionCard}>
          <Text style={styles.qLabel}>Question {index + 1}</Text>
          <Text style={styles.qText}>{question.prompt}</Text>
        </View>

        <View style={styles.options}>
          {question.options.map((opt) => {
            const isSelected = selected === opt.id;
            const showAsSelected = checked && isSelected;
            return (
              <Pressable
                key={opt.id}
                onPress={() => onPick(opt.id)}
                style={[
                  styles.option,
                  !checked && styles.optionIdle,
                  showAsSelected && styles.optionSelected,
                  checked && !isSelected && styles.optionDim,
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    showAsSelected ? styles.optionTextDark : styles.optionTextLight,
                  ]}
                >
                  {opt.text}
                </Text>
                {showAsSelected ? (
                  <View style={styles.checkCircle}>
                    <AppIcon name="check" size={16} color={colors.white} />
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {checked ? (
          <View style={styles.feedback}>
            <YellowHighlight text={isCorrect ? 'Boom!' : 'Oops!'} />
            <Text style={styles.feedbackText}>
              {isCorrect
                ? question.explanation
                  ? `Right! ${question.explanation}`
                  : 'Right! Keep going with the course.'
                : question.explanation ??
                  `The best answer is: ${question.options.find((o) => o.isCorrect)?.text ?? ''}`}
            </Text>
          </View>
        ) : null}

        <PrimaryButton
          title={index >= total - 1 ? 'SEE RESULTS →' : 'NEXT QUESTION →'}
          onPress={onNext}
          disabled={!checked}
          style={styles.cta}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.brand.electric },
  inner: { flexGrow: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  segments: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  segment: {
    flex: 1,
    height: 6,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  segmentOn: { backgroundColor: colors.white },
  prompt: { marginBottom: spacing.lg },
  questionCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 2,
    borderColor: colors.brand.navy,
  },
  qLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.brand.electric,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  qText: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.brand.navy,
    textTransform: 'uppercase',
  },
  options: { gap: spacing.sm, marginBottom: spacing.lg },
  option: {
    borderRadius: radius.lg,
    borderWidth: 1.5,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionIdle: {
    borderColor: 'rgba(255,255,255,0.55)',
    backgroundColor: 'rgba(16,26,58,0.28)',
  },
  optionSelected: {
    backgroundColor: colors.white,
    borderColor: colors.brand.navy,
  },
  optionDim: {
    opacity: 0.72,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(16,26,58,0.22)',
  },
  optionText: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    paddingRight: spacing.sm,
  },
  optionTextLight: { color: colors.white },
  optionTextDark: { color: colors.brand.navy },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedback: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 2,
    borderColor: colors.brand.navy,
    borderBottomWidth: 4,
  },
  feedbackText: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    color: colors.text.primary,
  },
  cta: { marginTop: 'auto' },
  resultCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.brand.navy,
    borderBottomWidth: 4,
    gap: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  resultScore: {
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    color: colors.brand.navy,
  },
  resultCopy: {
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    color: colors.text.secondary,
    lineHeight: 20,
  },
});
