import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { AppIcon } from '@/components/icons';
import { colors, fontFamilies, radius, shadows, spacing } from '@/theme';

type Props = {
  courseTitle: string;
  lessonLabel: string;
  progressPercent: number;
  onPress: () => void;
  style?: ViewStyle;
};

function burstPoints(cx: number, cy: number, outer: number, inner: number, spikes = 12) {
  const points: string[] = [];
  for (let i = 0; i < spikes * 2; i += 1) {
    const radiusAt = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / spikes) * i - Math.PI / 2;
    points.push(`${cx + radiusAt * Math.cos(angle)},${cy + radiusAt * Math.sin(angle)}`);
  }
  return points.join(' ');
}

function KeepGoingBadge() {
  return (
    <View style={styles.badge} pointerEvents="none">
      <Svg width={108} height={64} viewBox="0 0 108 64">
        <Polygon
          points={burstPoints(54, 32, 31, 22)}
          fill={colors.brand.yellow}
          stroke={colors.brand.navy}
          strokeWidth={2}
        />
      </Svg>
      <Text style={styles.badgeText}>KEEP{'\n'}GOING!</Text>
    </View>
  );
}

export function ContinueLearningCard({
  courseTitle,
  lessonLabel,
  progressPercent,
  onPress,
  style,
}: Props) {
  const fill = Math.min(100, Math.max(progressPercent, progressPercent > 0 ? 8 : 0));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Continue ${courseTitle}`}
      style={styles.pressable}
    >
      {({ pressed }) => (
        <View style={[styles.card, shadows.md, pressed && styles.pressed, style]}>
          <KeepGoingBadge />
          <View style={styles.body}>
            <View style={styles.copy}>
              <Text style={styles.label}>Continue learning</Text>
              <Text style={styles.title} numberOfLines={2}>
                {courseTitle}
              </Text>
              <Text style={styles.meta}>{lessonLabel}</Text>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${fill}%` }]} />
              </View>
            </View>
            <View style={styles.play}>
              <AppIcon name="play" size={22} color={colors.white} filled />
            </View>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    alignSelf: 'stretch',
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: colors.brand.navy,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md + 2,
    overflow: 'visible',
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  badge: {
    position: 'absolute',
    top: -28,
    right: 8,
    width: 108,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    transform: [{ rotate: '12deg' }],
  },
  badgeText: {
    position: 'absolute',
    fontFamily: fontFamilies.extraBold,
    fontSize: 11,
    lineHeight: 12,
    color: colors.brand.navy,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    paddingRight: spacing.sm,
  },
  label: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.brand.electric,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 20,
    lineHeight: 24,
    color: colors.brand.navy,
    textTransform: 'uppercase',
  },
  meta: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.text.secondary,
    marginTop: 2,
    marginBottom: spacing.sm,
  },
  track: {
    height: 7,
    backgroundColor: colors.brand.light,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.brand.electric,
    borderRadius: radius.full,
  },
  play: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.brand.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },
});
