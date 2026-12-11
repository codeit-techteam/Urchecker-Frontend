import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  icon: LucideIcon;
  text: string;
  style?: ViewStyle;
};

export function LearningSummaryCard({ icon: Icon, text, style }: Props) {
  return (
    <View style={[styles.card, style]}>
      <View style={styles.iconWrap}>
        <Icon color={colors.brand.electric} size={20} strokeWidth={2.2} />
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
