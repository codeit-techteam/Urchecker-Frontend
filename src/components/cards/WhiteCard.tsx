import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { colors, radius, spacing } from '@/theme';

type BorderVariant = 'navy' | 'soft';

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  bordered?: boolean;
  /** Soft light border for list cards; navy for emphasis. */
  borderVariant?: BorderVariant;
  selected?: boolean;
  onPress?: () => void;
  padding?: number;
};

export function WhiteCard({
  children,
  style,
  bordered = false,
  borderVariant = 'navy',
  selected = false,
  onPress,
  padding = spacing.lg,
}: Props) {
  const cardStyle: StyleProp<ViewStyle> = [
    styles.card,
    { padding },
    bordered && (borderVariant === 'soft' ? styles.borderedSoft : styles.bordered),
    selected && styles.selected,
    style,
  ];

  // NativeWind drops Pressable `style` when it is a function. Keep visual styles
  // on an inner View, and give Pressable flex so cards stretch full row width.
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={styles.pressable}
      >
        {({ pressed }) => (
          <View style={[cardStyle, pressed && styles.pressed]}>{children}</View>
        )}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
    alignSelf: 'stretch',
    minWidth: 0,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.card,
    width: '100%',
  },
  bordered: {
    borderWidth: 1.5,
    borderColor: colors.brand.navy,
  },
  borderedSoft: {
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  selected: {
    borderWidth: 2,
    borderColor: colors.brand.navy,
  },
  pressed: {
    opacity: 0.92,
  },
});
