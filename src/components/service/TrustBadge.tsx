import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { AppIcon } from '@/components/icons';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  label: string;
  style?: ViewStyle;
};

export function TrustBadge({ label, style }: Props) {
  return (
    <View style={[styles.tag, style]}>
      <AppIcon name="check" color={colors.white} size={14} strokeWidth={2.6} />
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.7)',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  text: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.white,
  },
});
