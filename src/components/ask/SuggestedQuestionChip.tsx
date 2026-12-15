import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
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
  // NativeWind drops Pressable `style` when it is a function — keep visuals on View.
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.chip,
            onBlue ? styles.chipOnBlue : styles.chipOnWhite,
            pressed && styles.pressed,
            pressed && !onBlue && styles.pressedOnWhite,
            style,
          ]}
        >
          <Text
            style={[styles.text, onBlue ? styles.textOnBlue : styles.textOnWhite]}
            numberOfLines={2}
          >
            {label}
          </Text>
        </View>
      )}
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOnWhite: {
    borderColor: colors.brand.electric,
    backgroundColor: colors.white,
  },
  chipOnBlue: {
    borderColor: colors.white,
    backgroundColor: 'transparent',
  },
  text: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    lineHeight: 17,
  },
  textOnWhite: { color: colors.brand.electric },
  textOnBlue: { color: colors.white },
  pressed: { opacity: 0.88 },
  pressedOnWhite: { backgroundColor: colors.brand.light },
});
