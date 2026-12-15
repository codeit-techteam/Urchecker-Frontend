import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { AppIcon } from '@/components/icons';
import { colors, fontFamilies, spacing } from '@/theme';

type Props = {
  size?: 'sm' | 'md' | 'lg';
  light?: boolean;
  style?: ViewStyle;
};

export function UrCheckerLogo({ size = 'md', light = true, style }: Props) {
  const icon = size === 'sm' ? 18 : size === 'lg' ? 28 : 22;
  const box = size === 'sm' ? 28 : size === 'lg' ? 40 : 32;
  const textSize = size === 'sm' ? 14 : size === 'lg' ? 22 : 16;

  return (
    <View style={[styles.row, style]}>
      <View style={[styles.iconBox, { width: box, height: box, borderRadius: box * 0.28 }]}>
        <AppIcon name="check" color={colors.brand.electric} size={icon} strokeWidth={3} />
      </View>
      <Text
        style={[
          styles.text,
          {
            fontSize: textSize,
            color: light ? colors.white : colors.brand.navy,
          },
        ]}
      >
        UrChecker
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconBox: {
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: fontFamilies.bold,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
});
