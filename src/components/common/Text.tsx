import React from 'react';
import { Text as RNText, TextProps, StyleSheet } from 'react-native';
import { colors, typography } from '@/theme';

type Variant = keyof typeof typography;

type Props = TextProps & {
  variant?: Variant;
  color?: string;
  center?: boolean;
  muted?: boolean;
};

export function AppText({
  variant = 'body',
  color,
  center,
  muted,
  style,
  ...rest
}: Props) {
  return (
    <RNText
      style={[
        typography[variant],
        {
          color: color || (muted ? colors.text.muted : colors.text.primary),
        },
        center && styles.center,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
});
