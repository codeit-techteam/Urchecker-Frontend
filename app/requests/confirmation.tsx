import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppIcon } from '@/components/icons';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { YellowHighlight } from '@/components/speech-bubbles/YellowHighlight';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { useRequestStore } from '@/store';
import { APP_CONFIG } from '@/constants/config';
import { REQUEST_STATUS_LABELS } from '@/types/request';
import { displayCheckTitle, formatRequestDateTime } from '@/utils/requestUi';
import { colors, fontFamilies, radius, spacing } from '@/theme';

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

  const firstName = request.fullName.split(' ')[0] || 'there';

  return (
    <BlueScreen scroll={false} contentStyle={styles.content}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <UrCheckerLogo style={styles.logo} />

        <View style={styles.hero}>
          <YellowHighlight text="We're on it!" rotate={false} style={styles.banner} />
          <MrCheckerMessage
            message={`Thanks, ${firstName}! Your quote comes in ${APP_CONFIG.quoteSlaHours} hrs.`}
            expression="celebration"
            characterSize={128}
            layout="column"
            style={styles.mascot}
          />
        </View>

        <WhiteCard bordered style={styles.summary}>
          <View style={styles.summaryTop}>
            <Text style={styles.requestId}>{request.id}</Text>
            <View style={styles.statusPill}>
              <Text style={styles.statusText}>{REQUEST_STATUS_LABELS[request.status]}</Text>
            </View>
          </View>
          <Text style={styles.checkTitle}>{displayCheckTitle(request.checkTitle)}</Text>
          <View style={styles.addressRow}>
            <AppIcon name="mapPin" color={colors.brand.electric} size={16} />
            <Text style={styles.address}>
              {request.address}, {request.city}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryBottom}>
            <Text style={styles.meta}>{formatRequestDateTime(request.createdAt)}</Text>
            <Text style={styles.emailPending}>Email notification pending</Text>
          </View>
        </WhiteCard>

        <Text style={styles.timelineTitle}>What happens next</Text>
        <View style={styles.timeline}>
          <View style={styles.timelineLine} />
          {NEXT_STEPS.map((item) => (
            <View key={item.step} style={styles.timelineItem}>
              <View style={styles.timelineCircle}>
                <Text style={styles.timelineNum}>{item.step}</Text>
              </View>
              <Text style={styles.timelineLabel}>{item.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.actions}>
        <PrimaryButton
          title="Track request"
          onPress={() => router.replace(`/requests/${request.id}`)}
        />
        <PrimaryButton
          title="Keep learning"
          variant="outline"
          onPress={() => router.replace('/(tabs)/university')}
        />
      </View>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: spacing.md,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    paddingBottom: spacing.lg,
  },
  logo: {
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  hero: {
    width: '100%',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  banner: {
    alignSelf: 'center',
    marginBottom: spacing.sm,
  },
  mascot: {
    width: '100%',
  },
  summary: {
    width: '100%',
    alignSelf: 'stretch',
    borderRadius: 22,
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
    letterSpacing: 0.3,
  },
  statusPill: {
    backgroundColor: colors.brand.light,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  statusText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.brand.electric,
    letterSpacing: 0.3,
  },
  checkTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.brand.navy,
    marginBottom: spacing.sm,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  address: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    lineHeight: 20,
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
    gap: spacing.sm,
    flexWrap: 'wrap',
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
    fontSize: 13,
    color: colors.white,
    letterSpacing: 0.4,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  timeline: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    position: 'relative',
  },
  timelineLine: {
    position: 'absolute',
    top: 17,
    left: '16%',
    right: '16%',
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  timelineItem: {
    flex: 1,
    alignItems: 'center',
  },
  timelineCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  timelineNum: {
    fontFamily: fontFamilies.bold,
    color: colors.brand.electric,
    fontSize: 15,
  },
  timelineLabel: {
    marginTop: spacing.sm,
    textAlign: 'center',
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.white,
  },
  actions: {
    width: '100%',
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  missing: {
    color: colors.white,
    fontFamily: fontFamilies.medium,
    marginBottom: spacing.lg,
  },
});
