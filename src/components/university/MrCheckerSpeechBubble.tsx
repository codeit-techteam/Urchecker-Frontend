import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { MrCheckerCharacter, type MrCheckerExpression } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { colors, spacing } from '@/theme';

type Props = {
  text: string;
  expression?: MrCheckerExpression;
  size?: number;
  style?: ViewStyle;
};

export function MrCheckerSpeechBubble({
  text,
  expression = 'explaining',
  size = 64,
  style,
}: Props) {
  return (
    <View style={[styles.row, style]}>
      <View style={styles.avatarRing}>
        <MrCheckerCharacter expression={expression} size={size} avatar />
      </View>
      <SpeechBubble text={text} tail="left" style={styles.bubble} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    width: '100%',
  },
  avatarRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  bubble: {
    flex: 1,
    minWidth: 0,
    maxWidth: '100%',
  },
});
