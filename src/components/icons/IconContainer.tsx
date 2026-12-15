import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { colors, radius } from '@/theme';

export type IconContainerTone =
  | 'light'
  | 'active'
  | 'white'
  | 'success'
  | 'warning'
  | 'error'
  | 'transparent';

type Props = {
  children: React.ReactNode;
  size?: number;
  tone?: IconContainerTone;
  rounded?: boolean;
  style?: ViewStyle;
};

const TONE_BG: Record<IconContainerTone, string> = {
  light: colors.brand.light,
  active: colors.tab.activeBg,
  white: colors.white,
  success: '#E7F8F0',
  warning: '#FFF6D8',
  error: '#FDECEE',
  transparent: 'transparent',
};

export function IconContainer({
  children,
  size = 40,
  tone = 'light',
  rounded = true,
  style,
}: Props) {
  return (
    <View
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: rounded ? radius.full : radius.md,
          backgroundColor: TONE_BG[tone],
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
