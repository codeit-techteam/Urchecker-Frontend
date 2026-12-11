import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, fontFamilies, spacing } from '@/theme';

type Props = {
  text: string;
  style?: ViewStyle;
  rotate?: boolean;
  /** Defaults to 12; pass heading sizes for comic callouts in titles. */
  fontSize?: number;
};

export function YellowHighlight({
  text,
  style,
  rotate = true,
  fontSize = 12,
}: Props) {
  const padV = Math.max(spacing.xs + 1, Math.round(fontSize * 0.2));
  const padH = Math.max(spacing.sm + 2, Math.round(fontSize * 0.35));

  return (
    <View
      style={[
        styles.box,
        { paddingHorizontal: padH, paddingVertical: padV },
        rotate && styles.tilt,
        style,
      ]}
    >
      <Text style={[styles.text, { fontSize, lineHeight: Math.round(fontSize * 1.15) }]}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.brand.yellow,
    borderWidth: 2,
    borderColor: colors.brand.navy,
    alignSelf: 'flex-start',
  },
  tilt: {
    transform: [{ rotate: '-2deg' }],
  },
  text: {
    fontFamily: fontFamilies.bold,
    color: colors.brand.navy,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
});
