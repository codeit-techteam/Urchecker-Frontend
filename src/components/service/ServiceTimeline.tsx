import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { colors, fontFamilies, spacing } from '@/theme';

type Props = {
  steps: readonly string[];
  style?: ViewStyle;
};

/** Vertical numbered process steps used on Screen 10. */
export function ServiceTimeline({ steps, style }: Props) {
  return (
    <View style={[styles.wrap, style]}>
      {steps.map((step, index) => (
        <View key={step} style={styles.block}>
          {index > 0 ? <View style={styles.connector} /> : null}
          <WhiteCard style={styles.card} padding={spacing.md}>
            <View style={styles.row}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          </WhiteCard>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {},
  block: { position: 'relative' },
  connector: {
    alignSelf: 'flex-start',
    marginLeft: spacing.md + 15,
    width: 2,
    height: 12,
    borderLeftWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.55)',
  },
  card: {
    marginBottom: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  badge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.white,
  },
  stepText: {
    flex: 1,
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.brand.navy,
    letterSpacing: 0.2,
    textTransform: 'uppercase',
  },
});
