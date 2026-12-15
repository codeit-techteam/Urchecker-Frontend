import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { AppIcon, type AppIconName } from '@/components/icons';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  icon: AppIconName;
  text: string;
  style?: ViewStyle;
};

export function LearningSummaryCard({ icon, text, style }: Props) {
  return (
    <View style={[styles.card, style]}>
      <View style={styles.iconWrap}>
        <AppIcon name={icon} color={colors.brand.electric} size={20} />
      </View>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    minHeight: 118,
    justifyContent: 'flex-start',
    gap: spacing.sm,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    lineHeight: 15,
    color: colors.brand.navy,
    textAlign: 'center',
  },
});
