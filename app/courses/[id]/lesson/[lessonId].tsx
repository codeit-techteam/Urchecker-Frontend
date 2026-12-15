import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/icons';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { LessonVideoPlayer } from '@/components/lessons/LessonVideoPlayer';
import { getCourseById } from '@/services/university/course.service';
import { getNextLesson } from '@/services/university/lesson.service';
import { useUniversityStore } from '@/store';
import { colors, fontFamilies, radius, spacing } from '@/theme';

export default function LessonScreen() {
  const router = useRouter();
  const { id, lessonId } = useLocalSearchParams<{ id: string; lessonId: string }>();
  const markLessonComplete = useUniversityStore((s) => s.markLessonComplete);
  const setActiveCourseLesson = useUniversityStore((s) => s.setActiveCourseLesson);
  const setPlaybackPosition = useUniversityStore((s) => s.setPlaybackPosition);
  const syncCourseProgress = useUniversityStore((s) => s.syncCourseProgress);
  const getCompletedLessonIds = useUniversityStore((s) => s.getCompletedLessonIds);
  const isCourseComplete = useUniversityStore((s) => s.isCourseComplete);

  const course = getCourseById(id);
  const lessonIndex = course?.lessons.findIndex((l) => l.id === lessonId) ?? -1;
  const lesson = course?.lessons[lessonIndex];
  const nextLesson = course ? getNextLesson(course.id, lessonId) : undefined;

  if (!course || !lesson) {
    return null;
  }

  const advanceAfterLesson = () => {
    markLessonComplete(course.id, lesson.id);
    const percent = syncCourseProgress(course.id);
    const completedIds = getCompletedLessonIds(course.id);
    const allLessonsDone = completedIds.length >= course.lessons.length || percent >= 100;

    if (nextLesson) {
      setActiveCourseLesson(course.id, nextLesson.id);
      router.replace(`/courses/${course.id}/lesson/${nextLesson.id}`);
      return;
    }

    if (allLessonsDone || isCourseComplete(course.id)) {
      router.push(`/certificates/${course.id}`);
      return;
    }

    router.push(`/certificates/${course.id}`);
  };

  const onCheckpoint = () => {
    if (lesson.quiz?.length) {
      router.push(`/courses/${course.id}/quiz?lessonId=${lesson.id}`);
      return;
    }
    advanceAfterLesson();
  };

  const onNext = () => {
    if (lesson.quiz?.length && !useUniversityStore.getState().getQuizResult(lesson.id)?.passed) {
      router.push(`/courses/${course.id}/quiz?lessonId=${lesson.id}`);
      return;
    }
    advanceAfterLesson();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <BlueStackHeader
          title={`Lesson ${lessonIndex + 1} of ${course.lessons.length}`}
          badge={`${lesson.durationMinutes} min`}
          fallbackHref="/(tabs)/university"
        />

        <LessonVideoPlayer
          titleHint={lesson.thumbnailHint}
          durationMinutes={lesson.durationMinutes}
          videoUrl={lesson.videoUrl}
          onProgress={(_, positionSec) => setPlaybackPosition(lesson.id, positionSec)}
          style={styles.player}
        />

        <Text style={styles.courseLabel}>{course.title}</Text>
        <Text style={styles.lessonTitle}>{lesson.title}</Text>
        <Text style={styles.description}>{lesson.description}</Text>

        <WhiteCard style={styles.takeaways} bordered>
          <Text style={styles.takeawayLabel}>Key takeaways</Text>
          {lesson.takeaways.map((item) => (
            <View key={item} style={styles.takeawayRow}>
              <AppIcon name="check" size={16} color={colors.brand.electric} />
              <Text style={styles.takeawayText}>{item}</Text>
            </View>
          ))}
        </WhiteCard>

        {lesson.pdfGuideId ? (
          <Pressable
            style={styles.pdfRow}
            onPress={() => router.push(`/courses/guides/${lesson.pdfGuideId}`)}
          >
            <AppIcon name="pdf" size={20} color={colors.white} />
            <View style={styles.pdfText}>
              <Text style={styles.pdfTitle}>{lesson.pdfTitle ?? 'Lesson guide'}</Text>
              <Text style={styles.pdfMeta}>PDF · open guide</Text>
            </View>
            <AppIcon name="arrowRight" size={18} color={colors.white} />
          </Pressable>
        ) : null}

        <View style={styles.actions}>
          <Pressable style={styles.checkpointBtn} onPress={onCheckpoint}>
            <Text style={styles.checkpointText}>Checkpoint</Text>
          </Pressable>
          <Pressable style={styles.nextBtn} onPress={onNext}>
            <Text style={styles.nextText}>
              {nextLesson ? 'Next lesson' : 'Finish course'}
            </Text>
            <AppIcon name="arrowRight" size={18} color={colors.brand.electric} />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.brand.electric },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: spacing['3xl'] },
  player: { marginBottom: spacing.lg },
  courseLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.text.onBlueMuted,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  lessonTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 22,
    color: colors.white,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
  },
  description: {
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.text.onBlueMuted,
    marginBottom: spacing.lg,
  },
  takeaways: { marginBottom: spacing.lg, borderBottomWidth: 3 },
  takeawayLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.brand.electric,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  takeawayRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
    alignItems: 'flex-start',
  },
  takeawayText: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    color: colors.text.primary,
  },
  pdfRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.65)',
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing['2xl'],
  },
  pdfText: { flex: 1 },
  pdfTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.white,
  },
  pdfMeta: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.onBlueMuted,
  },
  actions: { flexDirection: 'row', gap: spacing.sm },
  checkpointBtn: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.white,
    borderRadius: radius.pill,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkpointText: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.white,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  nextBtn: {
    flex: 1.2,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderBottomWidth: 3,
    borderBottomColor: colors.brand.navy,
  },
  nextText: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.brand.electric,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});
