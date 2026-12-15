import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  completedCourses: number;
  totalCourses: number;
  badgeCount: number;
  style?: ViewStyle;
};

export function UniversityProgressCard({
  completedCourses,
  totalCourses,
  badgeCount,
  style,
}: Props) {
  const percent = totalCourses === 0 ? 0 : Math.round((completedCourses / totalCourses) * 100);

  return (
    <View style={[styles.card, style]}>
      <View style={styles.row}>
        <Text style={styles.label}>
          My progress · {completedCourses} of {totalCourses} courses
        </Text>
        <Text style={styles.badge}>
          {badgeCount} badge{badgeCount === 1 ? '' : 's'}
        </Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${Math.max(percent, completedCourses > 0 ? 8 : 0)}%` },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.72)',
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    flex: 1,
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.white,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  badge: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.text.onBlueMuted,
    textTransform: 'uppercase',
  },
  track: {
    marginTop: spacing.sm,
    height: 7,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.28)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.white,
    borderRadius: radius.full,
  },
});
