import React, { useEffect } from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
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
  animate?: boolean;
};

const GREETING = require('../../../assets/characters/mr-checker-greeting.png');
const THINKING = require('../../../assets/characters/mr-checker-thinking.png');
const EXPLAINING = require('../../../assets/characters/mr-checker-explaining.png');
const AVATAR_SOURCE = require('../../../assets/characters/mr-checker-avatar.png');

const IMAGE_MAP: Record<MrCheckerExpression, ImageSourcePropType> = {
  greeting: GREETING,
  welcoming: GREETING,
  thinking: THINKING,
  explaining: EXPLAINING,
  pointing: EXPLAINING,
  celebration: GREETING,
};

const ASPECT: Record<MrCheckerExpression, number> = {
  greeting: 906 / 674,
  welcoming: 906 / 674,
  thinking: 410 / 246,
  explaining: 280 / 184,
  pointing: 280 / 184,
  celebration: 906 / 674,
};

export function MrCheckerCharacter({
  expression = 'greeting',
  size = 160,
  style,
  framed = false,
  avatar = false,
  animate,
}: Props) {
  const shouldAnimate = animate ?? !avatar;
  const opacity = useSharedValue(shouldAnimate ? 0 : 1);
  const translateY = useSharedValue(shouldAnimate ? 10 : 0);

  useEffect(() => {
    if (!shouldAnimate) return;
    opacity.value = withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) });
    translateY.value = withTiming(0, { duration: 320, easing: Easing.out(Easing.cubic) });
  }, [opacity, shouldAnimate, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  if (avatar) {
    return (
      <Animated.View
        style={[
          styles.avatar,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
          animatedStyle,
          style,
        ]}
      >
        <Image
          source={AVATAR_SOURCE}
          style={{ width: size, height: size }}
          resizeMode="cover"
          accessibilityLabel="Mr. Checker"
        />
      </Animated.View>
    );
  }

  const source = IMAGE_MAP[expression];
  const height = Math.round(size * ASPECT[expression]);

  return (
    <Animated.View
      style={[
        styles.figure,
        framed && styles.frame,
        { width: size, height },
        animatedStyle,
        style,
      ]}
    >
      <Image
        source={source}
        style={{ width: size, height }}
        resizeMode="contain"
        accessibilityLabel="Mr. Checker"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  figure: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'visible',
  },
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
    paddingTop: 8,
    backgroundColor: 'transparent',
  },
});
