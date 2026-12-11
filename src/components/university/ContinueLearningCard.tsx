import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Play } from 'lucide-react-native';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { YellowHighlight } from '@/components/speech-bubbles/YellowHighlight';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  courseTitle: string;
  lessonLabel: string;
  progressPercent: number;
  onPress: () => void;
  style?: ViewStyle;
};

export function ContinueLearningCard({
  courseTitle,
  lessonLabel,
  progressPercent,
  onPress,
  style,
}: Props) {
  return (
    <WhiteCard style={{ ...styles.card, ...style }} bordered onPress={onPress}>
      <YellowHighlight text="Keep going!" style={styles.badge} />
      <Text style={styles.label}>Continue learning</Text>
      <Text style={styles.title}>{courseTitle}</Text>
      <Text style={styles.meta}>{lessonLabel}</Text>
      <View style={styles.footer}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.min(100, progressPercent)}%` }]} />
        </View>
        <Pressable style={styles.play} onPress={onPress} accessibilityRole="button">
          <Play size={20} color={colors.white} fill={colors.white} />
        </Pressable>
      </View>
    </WhiteCard>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'visible',
    borderBottomWidth: 4,
    borderColor: colors.brand.navy,
  },
  badge: {
    position: 'absolute',
    top: -12,
    right: 12,
    zIndex: 2,
  },
  label: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.brand.electric,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    color: colors.brand.navy,
    textTransform: 'uppercase',
  },
  meta: {
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    color: colors.text.secondary,
    marginVertical: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  track: {
    flex: 1,
    height: 8,
    backgroundColor: colors.brand.light,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.brand.electric,
  },
  play: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
