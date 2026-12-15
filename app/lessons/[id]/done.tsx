import React, { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { type AppIconName } from '@/components/icons';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { LessonProgress } from '@/components/lessons/LessonProgress';
import { LearningSummaryCard } from '@/components/lessons/LearningSummaryCard';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import { getLessonById, getLessonsForStage } from '@/data/lessons';
import { useBuildingStore, useLessonStore } from '@/store';

const TAKEAWAY_ICONS: AppIconName[] = ['homeType', 'layers', 'shieldCheck'];

export default function LessonDoneScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = id ? getLessonById(id) : undefined;
  const completeLesson = useLessonStore((s) => s.completeLesson);
  const setSelectedAnswer = useLessonStore((s) => s.setSelectedAnswer);
  const setActiveLesson = useLessonStore((s) => s.setActiveLesson);
  const completedCount = useLessonStore((s) => s.completedCount);
  const progressByLesson = useLessonStore((s) => s.progressByLesson);
  const markCheckComplete = useBuildingStore((s) => s.markCheckComplete);

  const stageLessons = useMemo(
    () => (lesson ? getLessonsForStage(lesson.stage) : []),
    [lesson],
  );

  useEffect(() => {
    if (lesson) {
      completeLesson(lesson.id);
    }
  }, [lesson?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const learnedCount = useMemo(() => {
    if (!lesson) return 0;
    const ids = stageLessons.map((l) => l.id);
    // Ensure current lesson counts even before persist flush
    const base = completedCount(ids);
    const already = progressByLesson[lesson.id]?.isCompleted;
    return already ? base : Math.max(base, 1);
  }, [lesson, stageLessons, completedCount, progressByLesson]);

  if (!lesson) {
    return (
      <BlueScreen contentStyle={styles.centered}>
        <PrimaryButton title="Home" onPress={() => router.replace('/(tabs)/home')} />
      </BlueScreen>
    );
  }

  const nextLesson = stageLessons.find((l) => l.episodeNumber === lesson.episodeNumber + 1);

  const skipNext = () => {
    setSelectedAnswer(lesson.id, 'skip');
    if (nextLesson) {
      setActiveLesson(nextLesson.id);
      router.replace(`/lessons/${nextLesson.id}`);
    } else {
      router.replace('/(tabs)/home');
    }
  };

  const onNo = () => {
    setSelectedAnswer(lesson.id, 'no');
    if (nextLesson) setActiveLesson(nextLesson.id);
    router.push({
      pathname: '/diagnosis/not-yet',
      params: { lessonId: lesson.id },
    });
  };

  const onYes = () => {
    setSelectedAnswer(lesson.id, 'yes');
    markCheckComplete(lesson.id);
    if (nextLesson) setActiveLesson(nextLesson.id);
    router.push({
      pathname: '/diagnosis/have-report',
      params: { lessonId: lesson.id },
    });
  };

  return (
    <BlueScreen contentStyle={styles.content}>
      <UrCheckerLogo size="sm" />

      <LessonProgress
        lessonTitle={lesson.title}
        completedCount={learnedCount}
        totalCount={stageLessons.length}
        style={styles.progress}
      />

      <Text style={styles.sectionLabel}>What you learned</Text>
      <View style={styles.takeaways}>
        {lesson.takeaways.slice(0, 3).map((text, i) => {
          const icon = TAKEAWAY_ICONS[i] ?? 'homeType';
          return <LearningSummaryCard key={text} icon={icon} text={text} />;
        })}
      </View>

      <View style={styles.mrCard}>
        <MrCheckerCharacter expression="greeting" size={96} />
        <SpeechBubble text={lesson.checkQuestion} tail="left" style={styles.mrBubble} />
      </View>

      <PrimaryButton title="No, not yet →" onPress={onNo} style={styles.cta} />
      <PrimaryButton
        title="Yes, it's done →"
        variant="outline"
        onPress={onYes}
        style={styles.cta}
      />

      <Pressable onPress={skipNext} accessibilityRole="button">
        <Text style={styles.skip}>Skip to next check</Text>
      </Pressable>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
  },
  progress: {
    marginTop: spacing.lg,
  },
  sectionLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.white,
    letterSpacing: 0.4,
    marginBottom: spacing.md,
  },
  takeaways: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  mrCard: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginBottom: spacing.xl,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.55)',
    borderRadius: radius.xl,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    overflow: 'hidden',
  },
  mrBubble: {
    flex: 1,
    marginBottom: spacing.md,
    marginRight: spacing.xs,
  },
  cta: {
    marginBottom: spacing.md,
  },
  skip: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.white,
    textAlign: 'center',
    textDecorationLine: 'underline',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
});
