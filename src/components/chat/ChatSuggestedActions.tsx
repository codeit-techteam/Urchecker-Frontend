import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { SuggestedAction } from '@/types';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  actions: SuggestedAction[];
  onAction: (action: SuggestedAction) => void;
};

export function ChatSuggestedActions({ actions, onAction }: Props) {
  if (!actions.length) return null;
  return (
    <View style={styles.col}>
      {actions.map((action) => {
        const primary =
          action.type === 'talk_to_engineer' || action.type === 'open_lesson';
        return (
          <Pressable
            key={action.id}
            accessibilityRole="button"
            onPress={() => onAction(action)}
            style={[styles.btn, primary ? styles.primary : styles.outline]}
          >
            <Text style={[styles.text, primary ? styles.textPrimary : styles.textOutline]}>
              {action.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  col: { marginTop: spacing.md, gap: spacing.sm },
  btn: {
    borderRadius: radius.pill,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
  },
  primary: { backgroundColor: colors.brand.electric },
  outline: {
    borderWidth: 1.5,
    borderColor: colors.brand.electric,
    backgroundColor: colors.white,
  },
  text: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  textPrimary: { color: colors.white },
  textOutline: { color: colors.brand.electric },
});
