import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppIcon } from '@/components/icons';
import { BlueScreen } from '@/components/common/BlueScreen';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { YellowHighlight } from '@/components/speech-bubbles/YellowHighlight';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { ReportGauge } from '@/components/report/ReportGauge';
import { useRequestStore } from '@/store';
import { reportService } from '@/services/report/report.service';
import { MOCK_REPORT } from '@/mocks/requests';
import { displayCheckTitle } from '@/utils/requestUi';
import { goBackOrReplace } from '@/utils/navigation';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import type { RequestReportSummary } from '@/types';

export default function RequestReportScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const request = useRequestStore((s) => (id ? s.getById(id) : undefined));
  const updateStatus = useRequestStore((s) => s.updateStatus);
  const [report, setReport] = useState<RequestReportSummary | null>(request?.report ?? null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const data = await reportService.getReportByRequestId(request);
      if (!mounted) return;
      setReport(data ?? (request ? { ...MOCK_REPORT, requestId: request.id } : null));
      if (request && data && !request.report) {
        updateStatus(request.id, request.status === 'completed' ? 'completed' : 'report_ready', {
          report: data,
          reportReady: true,
        });
      }
    })();
    return () => {
      mounted = false;
    };
  }, [request, updateStatus]);

  if (!request) {
    return (
      <BlueScreen>
        <Text style={styles.missing}>Request not found.</Text>
        <PrimaryButton title="Back" onPress={() => goBackOrReplace(router, '/(tabs)/requests')} />
      </BlueScreen>
    );
  }

  const display = report ?? { ...MOCK_REPORT, requestId: request.id };

  const openNextLesson = () => {
    if (display.nextLessonId) {
      router.push(`/lessons/${display.nextLessonId}`);
      return;
    }
    router.push('/(tabs)/university');
  };

  return (
    <BlueScreen contentStyle={styles.content}>
      <View style={styles.header}>
        <Pressable onPress={() => goBackOrReplace(router, id ? `/requests/${id}` : '/(tabs)/requests')} style={styles.backBtn}>
          <AppIcon name="chevronLeft" color={colors.white} size={22} />
        </Pressable>
        <Text style={styles.headerId}>{request.id}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Report ready</Text>
        </View>
      </View>

      <MrCheckerMessage
        message="Good news! Here's what your report really says."
        expression="celebration"
        characterSize={74}
        style={styles.mascot}
      />

      <WhiteCard bordered style={styles.gaugeCard}>
        <YellowHighlight text={displayCheckTitle(display.summaryLabel)} style={styles.highlight} />
        <ReportGauge
          level={display.gaugeLevel}
          bearingCapacity={display.bearingCapacity}
          requiredCapacity={display.requiredCapacity}
          unit={display.unit}
        />
        {display.isIllustrative ? (
          <Text style={styles.sampleNote}>Sample demonstration content — not a verified assessment.</Text>
        ) : null}
      </WhiteCard>

      <WhiteCard bordered style={styles.meaningCard}>
        <Text style={styles.sectionTitle}>What this means</Text>
        {display.findings.map((line) => (
          <View key={line} style={styles.bulletRow}>
            <AppIcon name="check" size={14} state="success" strokeWidth={2.6} />
            <Text style={styles.bulletText}>{line}</Text>
          </View>
        ))}
      </WhiteCard>

      <View style={styles.nextBox}>
        <View style={styles.nextIcon}>
          <AppIcon name="help" color={colors.white} size={18} />
        </View>
        <View style={styles.nextCopy}>
          <Text style={styles.nextTitle}>What to do next</Text>
          <Text style={styles.nextBody}>{display.nextAction}</Text>
        </View>
      </View>

      <Pressable onPress={openNextLesson}>
        <WhiteCard style={styles.episodeCard}>
          <View style={styles.episodeCopy}>
            <Text style={styles.episodeMeta}>
              {display.nextLessonEpisode || 'EP 02'} · Next check
            </Text>
            <Text style={styles.episodeTitle}>
              {displayCheckTitle(display.nextLessonTitle || "What's under your plot")}
            </Text>
          </View>
          <View style={styles.playBtn}>
            <AppIcon name="play" color={colors.white} size={18} filled />
          </View>
        </WhiteCard>
      </Pressable>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.sm,
    paddingBottom: spacing['3xl'],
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
  },
  mascot: {
    marginBottom: spacing.lg,
  },
  gaugeCard: {
    alignItems: 'center',
    marginBottom: spacing.md,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    overflow: 'visible',
  },
  highlight: {
    position: 'absolute',
    top: -10,
    right: spacing.md,
    zIndex: 2,
  },
  sampleNote: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  meaningCard: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.brand.navy,
    marginBottom: spacing.md,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  check: {
    fontFamily: fontFamilies.bold,
    color: colors.brand.electric,
    fontSize: 16,
    lineHeight: 20,
  },
  bulletText: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.brand.navy,
    lineHeight: 20,
  },
  nextBox: {
    flexDirection: 'row',
    gap: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  nextIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextCopy: {
    flex: 1,
    gap: 2,
  },
  nextTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.white,
  },
  nextBody: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.text.onBlueMuted,
  },
  episodeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
  },
  episodeCopy: {
    flex: 1,
    gap: 2,
  },
  episodeMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.text.secondary,
  },
  episodeTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.brand.electric,
  },
  playBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missing: {
    color: colors.white,
    fontFamily: fontFamilies.medium,
    marginBottom: spacing.lg,
  },
});
