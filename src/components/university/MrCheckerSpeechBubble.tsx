import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { MrCheckerCharacter, type MrCheckerExpression } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { spacing } from '@/theme';

type Props = {
  text: string;
  expression?: MrCheckerExpression;
  size?: number;
  style?: ViewStyle;
};

export function MrCheckerSpeechBubble({
  text,
  expression = 'explaining',
  size = 80,
  style,
}: Props) {
  return (
    <View style={[styles.row, style]}>
      <MrCheckerCharacter expression={expression} size={size} framed />
      <SpeechBubble text={text} tail="left" style={styles.bubble} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  bubble: {
    flex: 1,
    marginBottom: spacing.md,
  },
});
