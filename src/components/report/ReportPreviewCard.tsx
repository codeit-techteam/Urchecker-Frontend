import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { WhiteCard } from '@/components/cards/WhiteCard';
import type { ReportSampleExplanation } from '@/types/report';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  sample: ReportSampleExplanation;
  style?: ViewStyle;
};

/**
 * Illustrative before/after technical → plain-language card (Screen 12).
 * Values are wireframe samples only — not the customer's real result.
 */
export function ReportPreviewCard({ sample, style }: Props) {
  return (
    <WhiteCard style={style ? { ...styles.card, ...style } : styles.card}>
      <View style={styles.techBox}>
        <Text style={styles.boxLabel}>{sample.technicalLabel}</Text>
        <Text style={styles.techValue}>{sample.technicalValue}</Text>
      </View>
      <View style={styles.arrowRow}>
        <ChevronDown color={colors.brand.electric} size={22} strokeWidth={2.5} />
      </View>
      <View style={styles.plainBox}>
        <Text style={styles.plainLabel}>{sample.plainLabel}</Text>
        <Text style={styles.plainValue}>{sample.plainValue}</Text>
      </View>
      {sample.isIllustrative ? (
        <Text style={styles.disclaimer}>Example only — not your report result</Text>
      ) : null}
    </WhiteCard>
  );
}

const styles = StyleSheet.create({
  card: {},
  techBox: {
    backgroundColor: colors.brand.light,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  boxLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.brand.electric,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  techValue: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.brand.navy,
  },
  arrowRow: { alignItems: 'center', marginVertical: spacing.xs },
  plainBox: {
    borderWidth: 1.5,
    borderColor: colors.brand.navy,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  plainLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.brand.electric,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  plainValue: {
    fontFamily: fontFamilies.medium,
    fontSize: 15,
    lineHeight: 22,
    color: colors.brand.navy,
  },
  disclaimer: {
    marginTop: spacing.sm,
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});
