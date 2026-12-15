import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { colors, fontFamilies, radius, spacing } from '@/theme';

export function ChatTypingIndicator() {
  return (
    <View style={styles.row}>
      <MrCheckerCharacter expression="thinking" size={36} avatar />
      <View style={styles.bubble}>
        <ActivityIndicator color={colors.brand.electric} />
        <Text style={styles.text}>Mr. Checker is typing…</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.brand.navy,
  },
  text: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.text.secondary,
  },
});
