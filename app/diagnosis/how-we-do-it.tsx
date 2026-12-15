import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { SecondaryButton } from '@/components/buttons/SecondaryButton';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { ServiceTimeline } from '@/components/service/ServiceTimeline';
import { TrustBadge } from '@/components/service/TrustBadge';
import { lessonIdParams, useLessonIdParam } from '@/hooks/useLessonIdParam';
import { checkFromLesson } from '@/utils/checkFromLesson';
import { reportService } from '@/services/report/report.service';
import { useReportStore } from '@/store';
import { colors, fontFamilies, spacing } from '@/theme';

const PROCESS_STEPS = [
  'Tell us where your site / location is',
  'Get a formal quote in 24–48 hrs',
  'A verified expert does the check',
] as const;

const TRUST_TAGS = [
  'Verified experts',
  'Independent',
  'Results explained simply',
  'Delhi NCR',
] as const;

export default function HowWeDoItScreen() {
  const router = useRouter();
  const lessonId = useLessonIdParam();
  const check = checkFromLesson(lessonId);
  const setSelectedService = useReportStore((s) => s.setSelectedService);
  const setRequestJourney = useReportStore((s) => s.setRequestJourney);
  const setLessonContext = useReportStore((s) => s.setLessonContext);
  const setReportStatus = useReportStore((s) => s.setReportStatus);

  useEffect(() => {
    setRequestJourney('not_yet');
    setLessonContext({
      lessonId: lessonId ?? null,
      selectedCheckType: check.checkType,
    });
  }, [check.checkType, lessonId, setLessonContext, setRequestJourney]);

  const onGetItDone = async () => {
    setSelectedService('NEW_TEST');
    setReportStatus('REQUEST_CREATED');
    await reportService.mockRequestNewSoilTest({
      lessonId,
      checkType: check.checkType,
    });
    router.push({
      pathname: '/requests/form',
      params: {
        flow: 'get_it_done',
        ...lessonIdParams(lessonId),
      },
    });
  };

  const onAskFirst = async () => {
    setSelectedService('TEAM_CALLBACK');
    await reportService.mockRequestEngineerCallback();
    router.push('/callbacks/book');
  };

  return (
    <BlueScreen scroll={false} contentStyle={styles.content}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <UrCheckerLogo style={styles.logo} />
        <MrCheckerMessage
          message="No problem. I'll get it done for you."
          expression="welcoming"
          characterSize={100}
          framed
          style={styles.message}
        />

        <Text style={styles.sectionLabel}>How it works</Text>
        <ServiceTimeline steps={PROCESS_STEPS} style={styles.timeline} />

        <View style={styles.tags}>
          {TRUST_TAGS.map((tag) => (
            <TrustBadge key={tag} label={tag} />
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title="Get it done for me →"
          style={styles.primaryCta}
          onPress={() => void onGetItDone()}
        />
        <SecondaryButton title="Ask a question first" onPress={() => void onAskFirst()} />
      </View>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, paddingTop: spacing.md },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: spacing.lg },
  footer: { paddingTop: spacing.md },
  logo: { marginBottom: spacing.lg },
  message: { marginBottom: spacing.xl },
  sectionLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.text.onBlueMuted,
    letterSpacing: 0.5,
    marginBottom: spacing.md,
  },
  timeline: { marginBottom: spacing.xl },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  primaryCta: { marginBottom: spacing.md },
});
