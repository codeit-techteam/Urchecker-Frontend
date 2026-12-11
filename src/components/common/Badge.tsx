import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from './Text';
import { colors, radius, spacing } from '@/theme';
import type { UrgencyLevel } from '@/types';

const urgencyColors: Record<UrgencyLevel, string> = {
  low: colors.status.success,
  medium: colors.status.warning,
  high: colors.status.error,
  critical: '#C62828',
};

type Props = {
  label: string;
  color?: string;
  urgency?: UrgencyLevel;
};

export function Badge({ label, color, urgency }: Props) {
  const bg = urgency ? urgencyColors[urgency] : color || colors.primary[500];
  return (
    <View style={[styles.badge, { backgroundColor: `${bg}22` }]}>
      <AppText variant="caption" style={{ color: bg, fontWeight: '600' }}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
});
