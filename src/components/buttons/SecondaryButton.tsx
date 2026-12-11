import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
  style?: ViewStyle;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
};

export function SecondaryButton({
  title,
  onPress,
  disabled,
  style,
  leftIcon,
  rightIcon,
}: Props) {
  // NativeWind drops Pressable `style` when it is a function — keep visuals on View.
  // Layout props (flex, minHeight) stay on Pressable so row layouts still stretch.
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={[styles.pressable, style]}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.base,
            pressed && !disabled && styles.pressed,
            disabled && styles.disabled,
          ]}
        >
          {leftIcon}
          <Text style={styles.text}>{title}</Text>
          {rightIcon}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    alignSelf: 'stretch',
    minWidth: 0,
  },
  base: {
    flex: 1,
    width: '100%',
    minHeight: 56,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing['2xl'],
    backgroundColor: colors.transparent,
    borderWidth: 2,
    borderColor: colors.white,
  },
  pressed: {
    opacity: 0.88,
  },
  disabled: {
    opacity: 0.4,
  },
  text: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.white,
  },
});
