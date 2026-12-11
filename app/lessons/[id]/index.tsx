import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, ImageIcon } from 'lucide-react-native';
import { BlueScreen } from '@/components/common/BlueScreen';
import { IconButton } from '@/components/common/IconButton';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { VideoPlayer } from '@/components/lessons/VideoPlayer';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import { getLessonById, getLessonsForStage, SOIL_TEST_DESCRIPTION } from '@/data/lessons';
import { useLessonStore, useSettingsStore } from '@/store';
import { BUILDING_STAGE_SHORT } from '@/types/building';

export default function LessonVideoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = id ? getLessonById(id) : undefined;
  const setActiveLesson = useLessonStore((s) => s.setActiveLesson);
  const updateProgress = useLessonStore((s) => s.updateProgress);
  const wifiOnlyVideos = useSettingsStore((s) => s.lessons.wifiOnlyVideos);
  const dataSaver = useSettingsStore((s) => s.lessons.dataSaver);
  const preferPictures = dataSaver || wifiOnlyVideos;
  const [saving, setSaving] = useState(false);

  const stageLessons = useMemo(
    () => (lesson ? getLessonsForStage(lesson.stage) : []),
    [lesson],
  );

  const onProgress = useCallback(
    (progress: number) => {
      if (lesson) updateProgress(lesson.id, progress);
    },
    [lesson, updateProgress],
  );

  if (!lesson) {
    return (
      <BlueScreen scroll={false} contentStyle={styles.missing}>
        <Text style={styles.missingText}>Lesson not found.</Text>
        <PrimaryButton title="GO HOME" onPress={() => router.replace('/(tabs)/home')} />
      </BlueScreen>
    );
  }

  const stageLabel = BUILDING_STAGE_SHORT[lesson.stage];
  const ep = String(lesson.episodeNumber).padStart(2, '0');
  const totalChecks = stageLessons.length;
  const description =
    lesson.id === 'plot-ep01'
      ? SOIL_TEST_DESCRIPTION
      : `Mr. Checker explains what ${lesson.title.toLowerCase()} means for your building.`;

  const onDone = () => {
    if (saving) return;
    setSaving(true);
    try {
      setActiveLesson(lesson.id);
      updateProgress(lesson.id, 1);
      router.push(`/lessons/${lesson.id}/done`);
    } finally {
      // Navigation unmounts this screen; keep state safe if push is delayed.
      setSaving(false);
    }
  };

  return (
    <BlueScreen scroll={false} contentStyle={styles.screen} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <IconButton onPress={() => router.back()} accessibilityLabel="Go back" size={40}>
            <ChevronLeft color={colors.white} size={22} strokeWidth={2.4} />
          </IconButton>
          <Text style={styles.headerTitle} numberOfLines={1}>
            CHECK {lesson.episodeNumber} · {lesson.title}
          </Text>
          <View style={styles.durationBadge}>
            <Text style={styles.durationBadgeText}>{lesson.duration}</Text>
          </View>
        </View>

        <VideoPlayer
          episodeLabel={`EP ${ep} · ${lesson.duration}`}
          durationLabel={lesson.duration}
          durationSeconds={lesson.durationSeconds}
          captions={lesson.captions}
          videoUrl={lesson.videoUrl}
          onProgress={onProgress}
          style={styles.player}
        />

        <Text style={styles.meta}>
          {stageLabel} · CHECK {lesson.episodeNumber} OF {totalChecks}
        </Text>
        <Text style={styles.lessonTitle}>{lesson.title}</Text>
        <Text style={styles.lessonBody}>{description}</Text>

        <Pressable
          style={[styles.pictureLink, preferPictures ? styles.pictureLinkPriority : null]}
          onPress={() => router.push(`/lessons/${lesson.id}/picture`)}
          accessibilityRole="button"
        >
          <ImageIcon color={colors.white} size={18} />
          <Text style={styles.pictureLinkText}>
            {preferPictures
              ? 'Data saver / Wi-Fi-only is on — use picture mode'
              : 'Slow internet? Switch to picture mode'}
          </Text>
          <ChevronRight color={colors.white} size={18} />
        </Pressable>
      </ScrollView>

      <View style={styles.footer} pointerEvents="box-none">
        <PrimaryButton
          title="DONE, NEXT →"
          onPress={onDone}
          loading={saving}
          style={styles.doneButton}
        />
      </View>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.md,
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  headerTitle: {
    flex: 1,
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.white,
    textTransform: 'uppercase',
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  durationBadge: {
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    minWidth: 48,
    alignItems: 'center',
  },
  durationBadgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.brand.navy,
  },
  player: {
    marginBottom: spacing.md,
  },
  meta: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.text.onBlueMuted,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  lessonTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 28,
    color: colors.white,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  lessonBody: {
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    color: colors.text.onBlueMuted,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  pictureLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.7)',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    minHeight: 56,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  pictureLinkPriority: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderColor: colors.brand.yellow,
  },
  pictureLinkText: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.white,
  },
  footer: {
    paddingTop: spacing.md,
    backgroundColor: colors.brand.electric,
    zIndex: 20,
  },
  doneButton: {
    borderRadius: 18,
    minHeight: 60,
  },
  missing: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  missingText: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.white,
    textAlign: 'center',
  },
});
