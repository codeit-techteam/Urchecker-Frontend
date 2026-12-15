import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { colors, fontFamilies, spacing } from '@/theme';

type Props = {
  disclaimer: string;
  onBack?: () => void;
};

export function ChatHeader({ disclaimer, onBack }: Props) {
  return (
    <View style={styles.wrap}>
      <BlueStackHeader
        title="Ask Mr. Checker"
        badge="AI guide"
        onBack={onBack}
        fallbackHref="/(tabs)/ask"
      />
      <Text style={styles.disclaimer}>{disclaimer}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  disclaimer: {
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    color: colors.text.onBlueMuted,
    textAlign: 'center',
    marginTop: -spacing.sm,
    marginBottom: spacing.md,
    lineHeight: 16,
  },
});
