import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { YellowHighlight } from '@/components/speech-bubbles/YellowHighlight';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { useRequestStore } from '@/store';
import { APP_CONFIG } from '@/constants/config';
import { REQUEST_STATUS_LABELS } from '@/types/request';
import { formatRequestDateTime } from '@/utils/requestUi';
import { colors, fontFamilies, spacing } from '@/theme';

const NEXT_STEPS = [
  { step: 1, label: 'Quote by email' },
  { step: 2, label: 'You confirm' },
  { step: 3, label: 'Expert visits' },
] as const;

export default function RequestConfirmationScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const request = useRequestStore((s) => (id ? s.getById(id) : undefined));

  if (!request) {
    return (
      <BlueScreen>
        <Text style={styles.missing}>Request not found.</Text>
        <PrimaryButton title="Back to requests" onPress={() => router.replace('/(tabs)/requests')} />
      </BlueScreen>
    );
  }

  const firstName = request.fullName.split(' ')[0]?.toUpperCase() || 'THERE';

  return (
    <BlueScreen contentStyle={styles.content}>
      <UrCheckerLogo />
      <YellowHighlight text="WE'RE ON IT!" style={styles.banner} />
      <MrCheckerMessage
        message={`THANKS, ${firstName}! YOUR QUOTE COMES IN ${APP_CONFIG.quoteSlaHours} HRS.`}
        expression="celebration"
        characterSize={110}
        layout="column"
        style={styles.mascot}
      />

      <WhiteCard bordered style={styles.summary}>
        <View style={styles.summaryTop}>
          <Text style={styles.requestId}>{request.id}</Text>
          <View style={styles.statusPill}>
            <Text style={styles.statusText}>{REQUEST_STATUS_LABELS[request.status]}</Text>
          </View>
        </View>
        <Text style={styles.checkTitle}>{request.checkTitle}</Text>
        <Text style={styles.address}>
          {request.address}, {request.city}
        </Text>
        <View style={styles.divider} />
        <View style={styles.summaryBottom}>
          <Text style={styles.meta}>{formatRequestDateTime(request.createdAt)}</Text>
          <Text style={styles.emailPending}>Email notification pending</Text>
        </View>
      </WhiteCard>

      <Text style={styles.timelineTitle}>WHAT HAPPENS NEXT</Text>
      <View style={styles.timeline}>
        {NEXT_STEPS.map((item, index) => (
          <View key={item.step} style={styles.timelineItem}>
            <View style={styles.timelineCircle}>
              <Text style={styles.timelineNum}>{item.step}</Text>
            </View>
            <Text style={styles.timelineLabel}>{item.label}</Text>
            {index < NEXT_STEPS.length - 1 ? <View style={styles.timelineDash} /> : null}
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          title="KEEP LEARNING"
          variant="outline"
          onPress={() => router.replace('/(tabs)/university')}
          style={styles.actionBtn}
        />
        <PrimaryButton
          title="TRACK REQUEST"
          onPress={() => router.replace('/(tabs)/requests')}
          style={styles.actionBtn}
        />
      </View>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    alignItems: 'center',
  },
  banner: {
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  mascot: {
    width: '100%',
    marginBottom: spacing.lg,
  },
  summary: {
    width: '100%',
    alignSelf: 'stretch',
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  requestId: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.brand.electric,
  },
  statusPill: {
    backgroundColor: colors.brand.light,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  statusText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.brand.electric,
    letterSpacing: 0.3,
  },
  checkTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    color: colors.brand.navy,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  address: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.text.secondary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginVertical: spacing.md,
  },
  summaryBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  meta: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.text.secondary,
  },
  emailPending: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.brand.electric,
  },
  timelineTitle: {
    alignSelf: 'flex-start',
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.white,
    letterSpacing: 0.5,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
  },
  timeline: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  timelineItem: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  timelineCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineNum: {
    fontFamily: fontFamilies.bold,
    color: colors.brand.electric,
    fontSize: 14,
  },
  timelineLabel: {
    marginTop: spacing.xs,
    textAlign: 'center',
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.text.onBlueMuted,
  },
  timelineDash: {
    position: 'absolute',
    top: 16,
    right: -18,
    width: 36,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.text.onBlueMuted,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    width: '100%',
  },
  actionBtn: {
    flex: 1,
    minHeight: 52,
  },
  missing: {
    color: colors.white,
    fontFamily: fontFamilies.medium,
    marginBottom: spacing.lg,
  },
});
