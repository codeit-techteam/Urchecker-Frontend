import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Check } from 'lucide-react-native';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { colors, fontFamilies, spacing } from '@/theme';

type Props = {
  lessonTitle: string;
  completedCount: number;
  totalCount: number;
  style?: ViewStyle;
};

export function LessonProgress({
  lessonTitle,
  completedCount,
  totalCount,
  style,
}: Props) {
  const pct = totalCount > 0 ? completedCount / totalCount : 0;
  const size = 56;
  const stroke = 5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - pct);

  return (
    <WhiteCard style={{ ...styles.card, ...style }}>
      <View style={styles.row}>
        <View style={styles.ringWrap}>
          <Svg width={size} height={size}>
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={colors.brand.light}
              strokeWidth={stroke}
              fill="none"
            />
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={colors.brand.electric}
              strokeWidth={stroke}
              fill="none"
              strokeDasharray={`${c} ${c}`}
              strokeDashoffset={offset}
              strokeLinecap="round"
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          </Svg>
          <View style={styles.checkCenter}>
            <Check color={colors.brand.electric} size={22} strokeWidth={3} />
          </View>
        </View>

        <View style={styles.copy}>
          <Text style={styles.meta}>LEARNING DONE · {lessonTitle}</Text>
          <Text style={styles.title}>
            {completedCount} OF {totalCount} CHECKS LEARNED
          </Text>
          <View style={styles.barTrack}>
            {Array.from({ length: totalCount }).map((_, i) => (
              <View
                key={`seg-${i}`}
                style={[styles.barSeg, i < completedCount && styles.barSegFilled]}
              />
            ))}
          </View>
        </View>
      </View>
    </WhiteCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  ringWrap: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCenter: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
  },
  meta: {
    fontFamily: fontFamilies.semibold,
    fontSize: 10,
    color: colors.brand.electric,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.brand.navy,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  barTrack: {
    flexDirection: 'row',
    gap: 4,
    height: 6,
  },
  barSeg: {
    flex: 1,
    borderRadius: 3,
    backgroundColor: colors.brand.light,
  },
  barSegFilled: {
    backgroundColor: colors.brand.electric,
  },
});
