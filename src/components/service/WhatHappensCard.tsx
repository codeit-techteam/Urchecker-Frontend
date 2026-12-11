import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { colors, fontFamilies, spacing } from '@/theme';

type Props = {
  title?: string;
  steps: readonly string[];
  style?: ViewStyle;
};

/** White "WHAT HAPPENS" numbered list card for Screen 09. */
export function WhatHappensCard({
  title = 'WHAT HAPPENS',
  steps,
  style,
}: Props) {
  return (
    <WhiteCard style={style ? { ...styles.card, ...style } : styles.card}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.list}>
        {steps.map((step, index) => (
          <View key={step} style={styles.row}>
            <View style={styles.rail}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{index + 1}</Text>
              </View>
              {index < steps.length - 1 ? <View style={styles.line} /> : null}
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>
    </WhiteCard>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.brand.navy,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: spacing.lg,
  },
  list: {
    gap: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    minHeight: 48,
  },
  rail: {
    alignItems: 'center',
    width: 28,
  },
  badge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.white,
  },
  line: {
    flex: 1,
    width: 2,
    minHeight: 20,
    marginVertical: 4,
    borderLeftWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.brand.secondary,
  },
  stepText: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 15,
    lineHeight: 22,
    color: colors.brand.navy,
    paddingTop: 3,
    paddingBottom: spacing.md,
  },
});
