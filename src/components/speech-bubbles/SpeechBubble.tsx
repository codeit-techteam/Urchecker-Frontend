import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Tail = 'bottom' | 'left' | 'right' | 'none';

type Props = {
  text: string;
  style?: StyleProp<ViewStyle>;
  tail?: Tail;
  darkBorder?: boolean;
};

/**
 * Comic-style speech bubble. Tails use a dual diamond (navy outer + white inner)
 * so the pointer is filled white and the bubble border doesn't cut through.
 * Shadow is a painted offset layer (not elevation) so Android doesn't stack the
 * bubble above the tail.
 */
export function SpeechBubble({
  text,
  style,
  tail = 'bottom',
  darkBorder = true,
}: Props) {
  return (
    <View style={[styles.wrap, style]}>
      {darkBorder ? <View style={styles.shadowPlate} pointerEvents="none" /> : null}

      <View style={[styles.bubble, darkBorder && styles.border]}>
        <Text style={styles.text}>{text}</Text>
      </View>

      {tail !== 'none' ? <BubbleTail side={tail} darkBorder={darkBorder} /> : null}
    </View>
  );
}

function BubbleTail({
  side,
  darkBorder,
}: {
  side: Exclude<Tail, 'none'>;
  darkBorder: boolean;
}) {
  if (side === 'left') {
    return (
      <View style={styles.tailLeftWrap} pointerEvents="none">
        {darkBorder ? <View style={[styles.diamond, styles.tailLeftOuter]} /> : null}
        <View style={[styles.diamond, styles.tailLeftInner]} />
      </View>
    );
  }

  if (side === 'right') {
    return (
      <View style={styles.tailRightWrap} pointerEvents="none">
        {darkBorder ? <View style={[styles.diamond, styles.tailRightOuter]} /> : null}
        <View style={[styles.diamond, styles.tailRightInner]} />
      </View>
    );
  }

  return (
    <View style={styles.tailBottomWrap} pointerEvents="none">
      {darkBorder ? <View style={[styles.diamond, styles.tailBottomOuter]} /> : null}
      <View style={[styles.diamond, styles.tailBottomInner]} />
    </View>
  );
}

const TAIL = 14;
const BORDER = 2.5;
const SHADOW_OFFSET = 3;

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    position: 'relative',
  },
  shadowPlate: {
    position: 'absolute',
    top: SHADOW_OFFSET,
    left: SHADOW_OFFSET,
    right: -SHADOW_OFFSET,
    bottom: -SHADOW_OFFSET,
    backgroundColor: colors.brand.navy,
    borderRadius: radius.lg,
    zIndex: 0,
  },
  bubble: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.md,
    width: '100%',
    zIndex: 1,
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
    letterSpacing: 0.2,
    flexShrink: 1,
  },
  diamond: {
    width: TAIL,
    height: TAIL,
    transform: [{ rotate: '45deg' }],
  },

  // Left — tip points toward Mr. Checker
  tailLeftWrap: {
    position: 'absolute',
    left: -(TAIL / 2),
    top: '50%',
    marginTop: -(TAIL / 2),
    width: TAIL + BORDER,
    height: TAIL,
    zIndex: 2,
  },
  tailLeftOuter: {
    position: 'absolute',
    left: 0,
    top: 0,
    backgroundColor: colors.brand.navy,
  },
  tailLeftInner: {
    position: 'absolute',
    // Shift right so navy tip shows as border; overlaps bubble to hide side seam
    left: BORDER,
    top: 0,
    backgroundColor: colors.white,
  },

  // Right
  tailRightWrap: {
    position: 'absolute',
    right: -(TAIL / 2),
    top: '50%',
    marginTop: -(TAIL / 2),
    width: TAIL + BORDER,
    height: TAIL,
    zIndex: 2,
  },
  tailRightOuter: {
    position: 'absolute',
    right: 0,
    top: 0,
    backgroundColor: colors.brand.navy,
  },
  tailRightInner: {
    position: 'absolute',
    right: BORDER,
    top: 0,
    backgroundColor: colors.white,
  },

  // Bottom
  tailBottomWrap: {
    position: 'absolute',
    left: '50%',
    marginLeft: -(TAIL / 2),
    bottom: -(TAIL / 2),
    width: TAIL,
    height: TAIL + BORDER,
    zIndex: 2,
  },
  tailBottomOuter: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    backgroundColor: colors.brand.navy,
  },
  tailBottomInner: {
    position: 'absolute',
    left: 0,
    bottom: BORDER,
    backgroundColor: colors.white,
  },
});
