import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppIcon } from '@/components/icons';
import { BlueScreen } from '@/components/common/BlueScreen';
import { IconButton } from '@/components/common/IconButton';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { SecondaryButton } from '@/components/buttons/SecondaryButton';
import { PictureModeCard } from '@/components/lessons/PictureModeCard';
import { SlideIndicator } from '@/components/lessons/SlideIndicator';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import { goBackOrReplace } from '@/utils/navigation';
import { getLessonById } from '@/data/lessons';
import { SOIL_TEST_SLIDES, type SoilIllustrationKey } from '@/data/soil-test-slides';
import { useLessonStore } from '@/store';
import type { PictureSlide } from '@/types/lesson';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PAGE_WIDTH = SCREEN_WIDTH - spacing.lg * 2;

type SlideView = PictureSlide & {
  illustrationKey: SoilIllustrationKey;
  shortLabel?: string;
};

export default function LessonPictureModeScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = id ? getLessonById(id) : undefined;
  const setCurrentSlide = useLessonStore((s) => s.setCurrentSlide);
  const updateProgress = useLessonStore((s) => s.updateProgress);
  const setActiveLesson = useLessonStore((s) => s.setActiveLesson);

  const slides: SlideView[] = useMemo(() => {
    if (!lesson) return [];
    if (lesson.id === 'plot-ep01') return SOIL_TEST_SLIDES;
    return lesson.pictureSlides.map((slide, i) => ({
      ...slide,
      illustrationKey: (['load', 'soil-strength', 'safe-foundation'][
        Math.min(i, 2)
      ] ?? 'load') as SoilIllustrationKey,
      shortLabel: `${i + 1} · ${slide.title}`,
    }));
  }, [lesson]);

  const listRef = useRef<FlatList<SlideView>>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setCurrentSlide(index);
  }, [index, setCurrentSlide]);

  if (!lesson || slides.length === 0) {
    return (
      <BlueScreen scroll={false} contentStyle={styles.centered}>
        <Text style={styles.errorText}>Pictures not available for this lesson.</Text>
        <PrimaryButton title="Back" onPress={() => goBackOrReplace(router, id ? `/lessons/${id}` : '/(tabs)/home')} />
      </BlueScreen>
    );
  }

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / PAGE_WIDTH);
    if (next !== index && next >= 0 && next < slides.length) setIndex(next);
  };

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, next));
    listRef.current?.scrollToIndex({ index: clamped, animated: true });
    setIndex(clamped);
  };

  const finish = () => {
    setActiveLesson(lesson.id);
    updateProgress(lesson.id, 1);
    router.replace(`/lessons/${lesson.id}/done`);
  };

  const onNext = () => {
    if (index < slides.length - 1) {
      goTo(index + 1);
    } else {
      finish();
    }
  };

  const current = slides[index];
  const stepLabel = current.shortLabel ?? `${index + 1} · ${current.title}`;

  return (
    <BlueScreen scroll={false} contentStyle={styles.screen}>
      <View style={styles.header}>
        <IconButton onPress={() => goBackOrReplace(router, id ? `/lessons/${id}` : '/(tabs)/home')} accessibilityLabel="Go back" size={40}>
          <AppIcon name="chevronLeft" color={colors.white} size={22} strokeWidth={2.4} />
        </IconButton>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {lesson.title} · Pictures
        </Text>
        <View style={styles.pageBadge}>
          <Text style={styles.pageBadgeText}>
            {index + 1} of {slides.length}
          </Text>
        </View>
      </View>

      <View style={styles.hintBar}>
        <AppIcon name="image" color={colors.white} size={16} />
        <Text style={styles.hintText}>Picture mode · no sound</Text>
        <Text style={styles.hintSwipe}>Swipe to read</Text>
      </View>

      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={styles.list}
        getItemLayout={(_, i) => ({
          length: PAGE_WIDTH,
          offset: PAGE_WIDTH * i,
          index: i,
        })}
        renderItem={({ item }) => (
          <View style={{ width: PAGE_WIDTH }}>
            <PictureModeCard
              message={item.body}
              illustrationKey={item.illustrationKey}
            />
          </View>
        )}
      />

      <Text style={styles.stepTitle}>{stepLabel}</Text>
      <SlideIndicator count={slides.length} activeIndex={index} style={styles.dots} />

      <View style={styles.navRow}>
        <SecondaryButton
          title="Previous"
          onPress={() => goTo(index - 1)}
          disabled={index === 0}
          leftIcon={<AppIcon name="chevronLeft" color={colors.white} size={18} />}
          style={styles.prevBtn}
        />
        <PrimaryButton title="Next →" onPress={onNext} style={styles.nextBtn} />
      </View>

      <Pressable
        onPress={() => router.replace(`/lessons/${lesson.id}`)}
        accessibilityRole="button"
      >
        <Text style={styles.retry}>Try the video again</Text>
      </Pressable>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingTop: spacing.sm,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  errorText: {
    fontFamily: fontFamilies.bold,
    color: colors.white,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  headerTitle: {
    flex: 1,
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.white,
    textAlign: 'center',
  },
  pageBadge: {
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  pageBadgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.brand.navy,
  },
  hintBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.65)',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  hintText: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.white,
  },
  hintSwipe: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.text.onBlueMuted,
  },
  list: {
    flexGrow: 0,
  },
  stepTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.white,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  dots: {
    marginBottom: spacing.lg,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  prevBtn: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: spacing.md,
  },
  nextBtn: {
    flex: 1,
    minHeight: 52,
  },
  retry: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.white,
    textAlign: 'center',
    textDecorationLine: 'underline',
    marginBottom: spacing.md,
  },
});
