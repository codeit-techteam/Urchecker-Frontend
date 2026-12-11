import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Variant = 'white' | 'blue' | 'outline' | 'navy';

type Props = {
  title: string;
  onPress?: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: Variant;
  style?: ViewStyle;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
};

export function PrimaryButton({
  title,
  onPress,
  loading,
  disabled,
  variant = 'white',
  style,
  leftIcon,
  rightIcon,
}: Props) {
  const isDisabled = disabled || loading;

  // NativeWind drops Pressable `style` when it is a function. Keep visual styles
  // on an inner View so the white CTA never disappears on blue screens.
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={isDisabled}
      style={styles.pressable}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.base,
            styles[variant],
            variant === 'white' && styles.whiteShadow,
            pressed && !isDisabled && styles.pressed,
            isDisabled && styles.disabled,
            style,
          ]}
        >
          {loading ? (
            <ActivityIndicator
              color={
                variant === 'white' || variant === 'outline'
                  ? colors.brand.electric
                  : colors.white
              }
            />
          ) : (
            <View style={styles.content}>
              {leftIcon}
              <Text style={[styles.text, styles[`text_${variant}`]]}>{title}</Text>
              {rightIcon}
            </View>
          )}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    alignSelf: 'stretch',
  },
  base: {
    minHeight: 56,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing['2xl'],
    alignSelf: 'stretch',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  white: {
    backgroundColor: colors.white,
  },
  whiteShadow: {
    borderBottomWidth: 3,
    borderBottomColor: colors.brand.navy,
  },
  blue: {
    backgroundColor: colors.brand.electric,
  },
  navy: {
    backgroundColor: colors.brand.navy,
  },
  outline: {
    backgroundColor: colors.transparent,
    borderWidth: 2,
    borderColor: colors.white,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  text_white: { color: colors.brand.electric },
  text_blue: { color: colors.white },
  text_navy: { color: colors.white },
  text_outline: { color: colors.white },
});
