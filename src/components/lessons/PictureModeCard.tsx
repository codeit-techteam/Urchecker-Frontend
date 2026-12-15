import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { SoilIllustration } from './SoilIllustrations';
import { colors, radius, spacing } from '@/theme';
import type { SoilIllustrationKey } from '@/data/soil-test-slides';

type Props = {
  message: string;
  illustrationKey: SoilIllustrationKey;
  style?: ViewStyle;
};

export function PictureModeCard({ message, illustrationKey, style }: Props) {
  return (
    <View style={[styles.card, style]}>
      <SoilIllustration kind={illustrationKey} />
      <View style={styles.body}>
        <SpeechBubble text={message} tail="right" style={styles.bubble} />
        <MrCheckerCharacter expression="explaining" size={88} style={styles.character} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius['2xl'],
    overflow: 'hidden',
    minHeight: 340,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.xs,
    minHeight: 150,
  },
  bubble: {
    flex: 1,
    marginBottom: spacing.md,
  },
  character: {
    marginBottom: -4,
  },
});
