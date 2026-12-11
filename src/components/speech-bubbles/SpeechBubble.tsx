import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  text: string;
  style?: StyleProp<ViewStyle>;
  tail?: 'bottom' | 'left' | 'right' | 'none';
  darkBorder?: boolean;
};

export function SpeechBubble({
  text,
  style,
  tail = 'bottom',
  darkBorder = true,
}: Props) {
  return (
    <View style={[styles.wrap, style]}>
      <View style={[styles.bubble, darkBorder && styles.border]}>
        <Text style={styles.text}>{text}</Text>
      </View>
      {tail === 'bottom' && <View style={[styles.tailBottom, darkBorder && styles.tailBorder]} />}
      {tail === 'left' && <View style={[styles.tailLeft, darkBorder && styles.tailBorder]} />}
      {tail === 'right' && <View style={[styles.tailRight, darkBorder && styles.tailBorder]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  bubble: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    width: '100%',
  },
  border: {
    borderWidth: 2,
    borderColor: colors.brand.navy,
  },
  text: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    lineHeight: 19,
    color: colors.brand.navy,
    textTransform: 'uppercase',
    letterSpacing: 0.2,
    flexShrink: 1,
  },
  tailBottom: {
    width: 14,
    height: 14,
    backgroundColor: colors.white,
    alignSelf: 'center',
    marginTop: -8,
    transform: [{ rotate: '45deg' }],
  },
  tailLeft: {
    position: 'absolute',
    left: -6,
    bottom: 14,
    width: 14,
    height: 14,
    backgroundColor: colors.white,
    transform: [{ rotate: '45deg' }],
  },
  tailRight: {
    position: 'absolute',
    right: -6,
    bottom: 14,
    width: 14,
    height: 14,
    backgroundColor: colors.white,
    transform: [{ rotate: '45deg' }],
  },
  tailBorder: {
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.brand.navy,
  },
});
