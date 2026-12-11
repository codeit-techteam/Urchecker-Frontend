import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { colors, fontFamilies, radius, shadows, spacing } from '@/theme';
import type { Lesson } from '@/types/lesson';

type Props = {
  lesson: Lesson;
  showStartBadge?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
};

export function LessonCard({ lesson, showStartBadge, onPress, style }: Props) {
  const ep = String(lesson.episodeNumber).padStart(2, '0');

  return (
    <WhiteCard
      onPress={onPress}
      style={{ ...styles.card, ...style }}
      padding={spacing.lg}
    >
      <View style={styles.topRow}>
        <Text style={styles.epMeta}>
          EP {ep} · {lesson.duration}
        </Text>
        {showStartBadge ? (
          <View style={styles.startBadge}>
            <Text style={styles.startBadgeText}>START HERE</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.title}>{lesson.title}</Text>
      <Text style={styles.description}>{lesson.description}</Text>
    </WhiteCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    width: '100%',
    minHeight: 108,
    justifyContent: 'center',
    ...shadows.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: 8,
  },
  epMeta: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.brand.electric,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    flexShrink: 1,
  },
  startBadge: {
    backgroundColor: colors.brand.yellow,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 5,
    borderWidth: 1.5,
    borderColor: colors.brand.navy,
    flexShrink: 0,
  },
  startBadgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.brand.navy,
    letterSpacing: 0.3,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 17,
    lineHeight: 23,
    color: colors.brand.navy,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  description: {
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    color: colors.text.secondary,
    lineHeight: 21,
  },
});
