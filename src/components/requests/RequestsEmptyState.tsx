import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, FileText, ShieldCheck } from 'lucide-react-native';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { colors, fontFamilies, spacing } from '@/theme';

const TRACK_STEPS = ['Request', 'Quote', 'Expert visit', 'Report'] as const;

type Props = {
  style?: ViewStyle;
};

export function RequestsEmptyState({ style }: Props) {
  const router = useRouter();

  return (
    <View style={[styles.wrap, style]}>
      <MrCheckerMessage
        message="NO REQUESTS YET. I'LL KEEP THEM ALL HERE."
        expression="thinking"
        characterSize={96}
        style={styles.mascot}
      />
      <Text style={styles.caption}>Quotes, expert visits and reports, in one place.</Text>

      <Text style={styles.sectionLabel}>WHAT YOU WILL TRACK HERE</Text>
      <View style={styles.trackRow}>
        {TRACK_STEPS.map((step, index) => (
          <View key={step} style={styles.trackStep}>
            <View style={styles.trackCircle}>
              <Text style={styles.trackNum}>{index + 1}</Text>
            </View>
            <Text style={styles.trackLabel}>{step}</Text>
            {index < TRACK_STEPS.length - 1 ? <View style={styles.trackDash} /> : null}
          </View>
        ))}
      </View>

      <Text style={[styles.sectionLabel, styles.startLabel]}>START A REQUEST</Text>
      <WhiteCard
        bordered
        onPress={() => router.push('/diagnosis/not-yet')}
        style={styles.optionCard}
      >
        <View style={styles.optionRow}>
          <View style={styles.iconWrap}>
            <ShieldCheck color={colors.brand.electric} size={22} />
          </View>
          <View style={styles.optionText}>
            <Text style={styles.optionTitle}>GET A CHECK DONE</Text>
            <Text style={styles.optionSub}>Verified engineers and labs</Text>
          </View>
          <ChevronRight color={colors.brand.navy} size={22} />
        </View>
      </WhiteCard>

      <WhiteCard
        bordered
        onPress={() => router.push('/diagnosis/have-report')}
        style={styles.optionCard}
      >
        <View style={styles.optionRow}>
          <View style={styles.iconWrap}>
            <FileText color={colors.brand.electric} size={22} />
          </View>
          <View style={styles.optionText}>
            <Text style={styles.optionTitle}>VERIFY A REPORT I HAVE</Text>
            <Text style={styles.optionSub}>Plain words or expert check</Text>
          </View>
          <ChevronRight color={colors.brand.navy} size={22} />
        </View>
      </WhiteCard>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
    paddingBottom: 100,
  },
  mascot: {
    marginTop: spacing.sm,
  },
  caption: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.text.onBlueMuted,
    marginBottom: spacing.sm,
  },
  sectionLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    letterSpacing: 0.6,
    color: colors.white,
    textTransform: 'uppercase',
    marginTop: spacing.sm,
  },
  startLabel: {
    marginTop: spacing.lg,
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  trackStep: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  trackCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand.electricDeep,
  },
  trackNum: {
    fontFamily: fontFamilies.bold,
    color: colors.white,
    fontSize: 13,
  },
  trackLabel: {
    marginTop: spacing.xs,
    fontFamily: fontFamilies.medium,
    fontSize: 10,
    color: colors.text.onBlueMuted,
    textAlign: 'center',
  },
  trackDash: {
    position: 'absolute',
    top: 15,
    right: -20,
    width: 28,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.text.onBlueMuted,
  },
  optionCard: {
    marginTop: spacing.xs,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.brand.navy,
    textTransform: 'uppercase',
  },
  optionSub: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.secondary,
  },
});
