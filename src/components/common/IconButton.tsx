import React from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius } from '@/theme';

type Variant = 'filled' | 'outline';

type Props = {
  children: React.ReactNode;
  onPress?: () => void;
  size?: number;
  variant?: Variant;
  style?: ViewStyle;
  accessibilityLabel?: string;
};

export function IconButton({
  children,
  onPress,
  size = 40,
  variant = 'outline',
  style,
  accessibilityLabel,
}: Props) {
  // NativeWind drops Pressable `style` when it is a function — keep visuals on View.
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.base,
            {
              width: size,
              height: size,
              borderRadius: radius.full,
            },
            variant === 'filled' ? styles.filled : styles.outline,
            pressed && styles.pressed,
            style,
          ]}
        >
          {children}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: {
    backgroundColor: colors.white,
  },
  outline: {
    backgroundColor: colors.transparent,
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.96 }],
  },
});
