import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'onWhite' | 'onBlue';
  style?: ViewStyle;
};

export function SuggestedQuestionChip({
  label,
  onPress,
  variant = 'onWhite',
  style,
}: Props) {
  const onBlue = variant === 'onBlue';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        onBlue ? styles.chipOnBlue : styles.chipOnWhite,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text
        style={[styles.text, onBlue ? styles.textOnBlue : styles.textOnWhite]}
        numberOfLines={2}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1.5,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    maxWidth: '100%',
  },
  chipOnWhite: {
    borderColor: colors.brand.electric,
    backgroundColor: colors.white,
  },
  chipOnBlue: {
    borderColor: 'rgba(255,255,255,0.75)',
    backgroundColor: 'transparent',
  },
  text: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    lineHeight: 17,
  },
  textOnWhite: { color: colors.brand.electric },
  textOnBlue: { color: colors.white },
  pressed: { opacity: 0.85 },
});
