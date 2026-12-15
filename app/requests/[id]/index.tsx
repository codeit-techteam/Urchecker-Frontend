import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppIcon } from '@/components/icons';
import { BlueScreen } from '@/components/common/BlueScreen';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { useRequestStore } from '@/store';
import { REQUEST_TIMELINE } from '@/mocks/requests';
import { displayCheckTitle, formatRequestListDate, listStatusBadge, timelineActionIndex } from '@/utils/requestUi';
import { goBackOrReplace } from '@/utils/navigation';
import { colors, fontFamilies, radius, spacing } from '@/theme';

export default function RequestDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const request = useRequestStore((s) => (id ? s.getById(id) : undefined));

  const timeline = useMemo(() => {
    if (!request) return [];
    const actionIndex = timelineActionIndex(request.status);
    return REQUEST_TIMELINE.map((item, index) => {
      const state =
        index < actionIndex ? 'done' : index === actionIndex ? 'current' : 'upcoming';
      let dateLabel = index === actionIndex + 1 ? 'Next' : 'Later';
      if (state === 'done') {
        dateLabel = formatRequestListDate(request.updatedAt || request.createdAt);
        if (item.key === 'received') {
          dateLabel = formatRequestListDate(request.createdAt);
        }
      }
      if (state === 'current') {
        dateLabel = item.key === 'quote_accepted' ? 'Now' : formatRequestListDate(request.updatedAt || request.createdAt);
        if (item.key === 'quote_accepted' && request.status === 'quote_sent') {
          dateLabel = 'Now';
        }
      }
      if (item.key === 'visit_scheduled' && request.visitDate && state !== 'upcoming') {
        dateLabel = formatRequestListDate(request.visitDate);
      }
      return { ...item, state, dateLabel };
    });
  }, [request]);

  if (!request) {
    return (
      <BlueScreen>
        <Text style={styles.missing}>Request not found.</Text>
        <PrimaryButton title="Back" onPress={() => goBackOrReplace(router, '/(tabs)/requests')} />
      </BlueScreen>
    );
  }

  const showQuoteCta =
    (request.status === 'quote_sent' || request.status === 'quote_accepted') &&
    Boolean(request.quote);
  const showReportCta =
    request.reportReady ||
    request.status === 'report_ready' ||
    request.status === 'completed';

  const speech = showQuoteCta && request.status === 'quote_sent'
    ? 'Your turn! Your quote is ready. Check it below.'
    : request.status === 'quote_accepted'
      ? 'Great! Our team will call to fix your visit.'
      : showReportCta
        ? 'Good news! Your report explanation is ready.'
        : "I'll update you here at every step.";

  return (
    <BlueScreen contentStyle={styles.content}>
      <View style={styles.header}>
        <Pressable onPress={() => goBackOrReplace(router, '/(tabs)/requests')} style={styles.backBtn}>
          <AppIcon name="chevronLeft" color={colors.white} size={22} />
        </Pressable>
        <Text style={styles.headerId}>{request.id}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{listStatusBadge(request)}</Text>
        </View>
      </View>

      <Text style={styles.title}>{displayCheckTitle(request.checkTitle)}</Text>

      <MrCheckerMessage
        message={speech}
        expression={showQuoteCta ? 'pointing' : 'explaining'}
        characterSize={82}
        style={styles.mascot}
      />

      <WhiteCard bordered style={styles.card}>
        <Text style={styles.cardEyebrow}>Progress</Text>
        {timeline.map((item) => (
          <View
            key={item.id}
            style={[styles.timelineRow, item.state === 'current' && styles.timelineCurrent]}
          >
            <View
              style={[
                styles.timelineDot,
                item.state === 'done' && styles.timelineDotDone,
                item.state === 'current' && styles.timelineDotCurrent,
              ]}
            >
              {item.state === 'done' ? (
                <AppIcon name="check" size={12} color={colors.white} strokeWidth={2.6} />
              ) : item.state === 'current' ? (
                <AppIcon name="alert" size={12} color={colors.brand.electric} />
              ) : null}
            </View>
            <View style={styles.timelineCopy}>
              <Text
                style={[
                  styles.timelineLabel,
                  item.state === 'current' && styles.timelineLabelCurrent,
                ]}
              >
                {item.label}
              </Text>
              <Text
                style={[
                  styles.timelineDate,
                  item.state === 'current' && styles.timelineDateNow,
                ]}
              >
                {item.dateLabel}
              </Text>
            </View>
          </View>
        ))}
      </WhiteCard>

      <WhiteCard bordered style={styles.siteCard}>
        <View style={styles.siteIcon}>
          <AppIcon name="mapPin" color={colors.brand.electric} size={20} />
        </View>
        <View style={styles.siteCopy}>
          <Text style={styles.siteEyebrow}>Your site</Text>
          <Text style={styles.siteAddress}>
            {request.address}, {request.city}
          </Text>
          <Text style={styles.siteMeta}>
            {request.propertyType || 'Home'} ·{' '}
            {request.flow === 'get_it_done' ? 'Before you build' : 'Verification'} · PIN{' '}
            {request.pinCode}
          </Text>
        </View>
      </WhiteCard>

      <View style={styles.actions}>
        <PrimaryButton
          title="Talk to team"
          variant="outline"
          style={styles.action}
          onPress={() => router.push('/support')}
        />
        {showQuoteCta && request.status === 'quote_sent' ? (
          <PrimaryButton
            title="View quote →"
            style={styles.action}
            onPress={() => router.push(`/requests/${request.id}/quote`)}
          />
        ) : showReportCta ? (
          <PrimaryButton
            title="View report →"
            style={styles.action}
            onPress={() => router.push(`/requests/${request.id}/report`)}
          />
        ) : request.quote ? (
          <PrimaryButton
            title="View quote →"
            style={styles.action}
            onPress={() => router.push(`/requests/${request.id}/quote`)}
          />
        ) : (
          <PrimaryButton
            title="View quote →"
            style={styles.action}
            onPress={() => router.push(`/requests/${request.id}/quote`)}
          />
        )}
      </View>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerId: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    color: colors.white,
    letterSpacing: 0.4,
  },
  badge: {
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  badgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.brand.electric,
    letterSpacing: 0.3,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 24,
    color: colors.white,
    marginBottom: spacing.md,
  },
  mascot: {
    marginBottom: spacing.lg,
  },
  card: {
    marginBottom: spacing.md,
  },
  cardEyebrow: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.brand.electric,
    letterSpacing: 0.4,
    marginBottom: spacing.md,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    paddingHorizontal: spacing.xs,
  },
  timelineCurrent: {
    backgroundColor: colors.brand.light,
  },
  timelineDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.border.default,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  timelineDotDone: {
    backgroundColor: colors.brand.electric,
    borderColor: colors.brand.electric,
  },
  timelineDotCurrent: {
    backgroundColor: colors.brand.yellow,
    borderColor: colors.brand.navy,
  },
  timelineDotText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.white,
  },
  timelineDotTextCurrent: {
    color: colors.brand.navy,
  },
  timelineCopy: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  timelineLabel: {
    flex: 1,
    fontFamily: fontFamilies.semibold,
    fontSize: 14,
    color: colors.brand.navy,
  },
  timelineLabelCurrent: {
    color: colors.brand.electric,
  },
  timelineDate: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.text.secondary,
  },
  timelineDateNow: {
    color: colors.brand.electric,
    fontFamily: fontFamilies.bold,
  },
  siteCard: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  siteIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  siteCopy: {
    flex: 1,
    gap: 2,
  },
  siteEyebrow: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.brand.electric,
    letterSpacing: 0.4,
  },
  siteAddress: {
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    color: colors.brand.navy,
  },
  siteMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.text.secondary,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  action: {
    flex: 1,
    minHeight: 52,
  },
  missing: {
    color: colors.white,
    fontFamily: fontFamilies.medium,
    marginBottom: spacing.lg,
  },
});
