import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { MrCheckerCharacter, MrCheckerExpression } from './MrCheckerCharacter';
import { radius, spacing } from '@/theme';

type Props = {
  message: string;
  expression?: MrCheckerExpression;
  characterSize?: number;
  layout?: 'row' | 'column' | 'overlay';
  framed?: boolean;
  style?: ViewStyle;
};

export function MrCheckerMessage({
  message,
  expression = 'explaining',
  characterSize = 110,
  layout = 'row',
  framed = false,
  style,
}: Props) {
  if (layout === 'column') {
    return (
      <View style={[styles.column, framed && styles.framed, style]}>
        <MrCheckerCharacter expression={expression} size={characterSize} />
        <SpeechBubble text={message} style={styles.bubbleGap} />
      </View>
    );
  }

  return (
    <View style={[styles.row, framed && styles.framed, style]}>
      <View style={styles.characterWrap}>
        <MrCheckerCharacter expression={expression} size={characterSize} />
      </View>
      <SpeechBubble text={message} style={styles.flexBubble} tail="left" />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  column: {
    alignItems: 'center',
  },
  characterWrap: {
    flexShrink: 0,
  },
  framed: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.55)',
    borderRadius: radius.xl,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    overflow: 'hidden',
  },
  bubbleGap: {
    marginTop: spacing.sm,
  },
  flexBubble: {
    flex: 1,
    minWidth: 0,
  },
});
