import React from 'react';
import { Image, StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { colors } from '@/theme';

export type MrCheckerExpression =
  | 'greeting'
  | 'welcoming'
  | 'thinking'
  | 'explaining'
  | 'pointing'
  | 'celebration';

type Props = {
  expression?: MrCheckerExpression;
  size?: number;
  style?: ViewStyle;
  framed?: boolean;
  /** Circular face crop for cards / conversation rows. */
  avatar?: boolean;
};

const IMAGE_MAP: Partial<Record<MrCheckerExpression, number>> = {
  greeting: require('../../../assets/characters/mr-checker-greeting.png'),
  welcoming: require('../../../assets/characters/mr-checker-greeting.png'),
  thinking: require('../../../assets/characters/mr-checker-thinking.png'),
  explaining: require('../../../assets/characters/mr-checker-explaining.png'),
};

const AVATAR_SOURCE = require('../../../assets/characters/mr-checker-avatar.png');

/** Fallback vector illustration when photo crop is unavailable. */
function MrCheckerSvg({ size }: { size: number }) {
  const s = size;
  return (
    <Svg width={s} height={s * 1.15} viewBox="0 0 160 184">
      <Ellipse cx="80" cy="178" rx="48" ry="6" fill="rgba(16,26,58,0.15)" />
      <Path d="M40 110 C40 70 55 48 80 48 C105 48 120 70 120 110 L120 170 L40 170 Z" fill="#FFFFFF" />
      <Rect x="52" y="88" width="56" height="70" rx="6" fill={colors.brand.navy} />
      <Path d="M40 110 L52 95 L52 170 L40 170 Z" fill="#F2F4FF" />
      <Path d="M120 110 L108 95 L108 170 L120 170 Z" fill="#F2F4FF" />
      <Circle cx="108" cy="108" r="10" fill={colors.brand.electric} />
      <Path d="M104 108 L107 111 L113 104" stroke="#fff" strokeWidth="2" fill="none" />
      <Circle cx="80" cy="52" r="34" fill="#E8D5C4" />
      <Path
        d="M48 48 C52 22 70 14 80 16 C96 12 112 24 112 48 C100 40 90 42 80 42 C70 42 58 38 48 48 Z"
        fill="#9AA0A8"
      />
      <Ellipse cx="68" cy="54" rx="7" ry="7" fill="#fff" stroke={colors.brand.navy} strokeWidth="2" />
      <Ellipse cx="92" cy="54" rx="7" ry="7" fill="#fff" stroke={colors.brand.navy} strokeWidth="2" />
      <Circle cx="68" cy="54" r="2.5" fill={colors.brand.navy} />
      <Circle cx="92" cy="54" r="2.5" fill={colors.brand.navy} />
      <Path d="M70 68 Q80 74 90 68" stroke={colors.brand.navy} strokeWidth="2" fill="none" />
      <Path d="M62 78 Q80 88 98 78" stroke="#B8A090" strokeWidth="3" fill="none" />
    </Svg>
  );
}

export function MrCheckerCharacter({
  expression = 'greeting',
  size = 160,
  style,
  framed = false,
  avatar = false,
}: Props) {
  if (avatar) {
    return (
      <View
        style={[
          styles.avatar,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
          style,
        ]}
      >
        <Image
          source={AVATAR_SOURCE}
          style={{ width: size, height: size }}
          resizeMode="cover"
          accessibilityLabel="Mr. Checker"
        />
      </View>
    );
  }

  const source = IMAGE_MAP[expression];
  // Greeting / thinking art is taller portrait; keep other expressions near-square.
  const aspect =
    expression === 'greeting' || expression === 'welcoming'
      ? 1.55
      : expression === 'thinking'
        ? 1.68
        : 1.15;
  const height = size * aspect;

  return (
    <View style={[framed && styles.frame, { width: size, height }, style]}>
      {source ? (
        <Image
          source={source}
          style={{ width: size, height }}
          resizeMode="contain"
        />
      ) : (
        <MrCheckerSvg size={size} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    overflow: 'hidden',
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.55)',
    borderRadius: 24,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
