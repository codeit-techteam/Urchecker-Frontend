import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Home, Pencil } from 'lucide-react-native';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { LessonTimeline } from '@/components/lessons/LessonTimeline';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import { useBuildingStore, useLessonStore } from '@/store';
import { getHomeHeadline, getLessonsForStage } from '@/data/lessons';
import { BUILDING_TYPE_LABELS } from '@/types/building';

export default function HomeTabScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const selectedStage = useBuildingStore((s) => s.selectedStage);
  const selectedType = useBuildingStore((s) => s.selectedType);
  const activeBuilding = useBuildingStore((s) => s.getActiveBuilding());
  const activeLessonId = useLessonStore((s) => s.activeLessonId);
  const setActiveLesson = useLessonStore((s) => s.setActiveLesson);
  // Subscribe only to completion flags — not every video scrub tick — so
  // HomeTabScreen never re-renders mid-VideoPlayer update (LogBox overlay).
  const completedKey = useLessonStore((s) =>
    Object.entries(s.progressByLesson)
      .filter(([, p]) => p.isCompleted)
      .map(([id]) => id)
      .sort()
      .join('|'),
  );

  const lessons = useMemo(() => getLessonsForStage(selectedStage), [selectedStage]);
  const lessonIds = lessons.map((l) => l.id);
  const completedIds = useMemo(
    () => new Set(completedKey ? completedKey.split('|') : []),
    [completedKey],
  );
  const doneCount = lessonIds.filter((id) => completedIds.has(id)).length;
  const headline = getHomeHeadline(selectedStage);
  const buildingName = activeBuilding?.name?.toUpperCase() ?? 'MY PLOT';
  const typeLabel = BUILDING_TYPE_LABELS[selectedType].toUpperCase();
  const headlineSize = width < 360 ? 26 : width < 400 ? 28 : 30;
  const characterSize = width < 360 ? 84 : 92;

  return (
    <BlueScreen edges={['top']} contentStyle={styles.content}>
      <UrCheckerLogo size="sm" />

      <View style={styles.selectorRow}>
        <Pressable
          onPress={() => router.push('/buildings')}
          accessibilityRole="button"
          accessibilityLabel="Change building"
          style={styles.selectorPressable}
        >
          <View style={styles.selectorPill}>
            <Home color={colors.white} size={16} strokeWidth={2.2} />
            <Text style={styles.selectorText} numberOfLines={1}>
              {buildingName} · {typeLabel}
            </Text>
            <Pencil color={colors.white} size={14} />
          </View>
        </Pressable>
        <Text style={styles.progressMeta} numberOfLines={1}>
          {doneCount} OF {lessons.length} DONE
        </Text>
      </View>

      <Text
        style={[
          styles.headline,
          {
            fontSize: headlineSize,
            lineHeight: headlineSize + 6,
          },
        ]}
      >
        {headline}
      </Text>

      <View style={styles.mrCard}>
        <MrCheckerCharacter expression="greeting" size={characterSize} style={styles.mrCharacter} />
        <SpeechBubble
          text="START HERE. THESE CHECKS SAVE THE MOST MONEY LATER."
          tail="left"
          style={styles.mrBubble}
        />
      </View>

      <LessonTimeline
        lessons={lessons}
        completedIds={completedIds}
        activeLessonId={activeLessonId}
        onPressLesson={(lesson) => {
          setActiveLesson(lesson.id);
          router.push(`/lessons/${lesson.id}`);
        }}
      />
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing['6xl'] + 28,
  },
  selectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  selectorPressable: {
    flex: 1,
    minWidth: 0,
  },
  selectorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.white,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
  },
  selectorText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.white,
    letterSpacing: 0.3,
    flex: 1,
    minWidth: 0,
    textTransform: 'uppercase',
  },
  progressMeta: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.white,
    letterSpacing: 0.3,
    flexShrink: 0,
    textAlign: 'right',
  },
  headline: {
    fontFamily: fontFamilies.bold,
    color: colors.white,
    textTransform: 'uppercase',
    letterSpacing: 0.2,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  mrCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xl,
    borderWidth: 1.5,
    borderColor: 'rgba(224,230,255,0.55)',
    borderRadius: radius.xl,
    paddingLeft: spacing.xs,
    paddingRight: spacing.md,
    paddingVertical: spacing.sm,
  },
  mrCharacter: {
    marginBottom: -2,
  },
  mrBubble: {
    flex: 1,
    minWidth: 0,
    alignSelf: 'center',
    maxWidth: '100%',
  },
});
