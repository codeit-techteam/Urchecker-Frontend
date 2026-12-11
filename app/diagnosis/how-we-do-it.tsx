import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { SecondaryButton } from '@/components/buttons/SecondaryButton';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { ServiceTimeline } from '@/components/service/ServiceTimeline';
import { TrustBadge } from '@/components/service/TrustBadge';
import { lessonIdParams, useLessonIdParam } from '@/hooks/useLessonIdParam';
import { reportService } from '@/services/report/report.service';
import { useReportStore } from '@/store';
import { colors, fontFamilies, spacing } from '@/theme';

const PROCESS_STEPS = [
  'TELL US WHERE YOUR SITE IS',
  'GET A FORMAL QUOTE IN 24–48 HRS',
  'A VERIFIED EXPERT DOES THE CHECK',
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
  const setSelectedService = useReportStore((s) => s.setSelectedService);
  const setRequestJourney = useReportStore((s) => s.setRequestJourney);
  const setLessonContext = useReportStore((s) => s.setLessonContext);
  const setReportStatus = useReportStore((s) => s.setReportStatus);

  useEffect(() => {
    setRequestJourney('not_yet');
    setLessonContext({
      lessonId: lessonId ?? null,
      selectedCheckType: 'soil_test',
    });
  }, [lessonId, setLessonContext, setRequestJourney]);

  const onGetItDone = async () => {
    setSelectedService('NEW_TEST');
    setReportStatus('REQUEST_CREATED');
    await reportService.mockRequestNewSoilTest({
      lessonId,
      checkType: 'soil_test',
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
    <BlueScreen contentStyle={styles.content}>
      <UrCheckerLogo style={styles.logo} />
      <MrCheckerMessage
        message="NO PROBLEM. I'LL GET IT DONE FOR YOU."
        expression="welcoming"
        characterSize={100}
        framed
        style={styles.message}
      />

      <Text style={styles.sectionLabel}>HOW IT WORKS</Text>
      <ServiceTimeline steps={PROCESS_STEPS} style={styles.timeline} />

      <View style={styles.tags}>
        {TRUST_TAGS.map((tag) => (
          <TrustBadge key={tag} label={tag} />
        ))}
      </View>

      <PrimaryButton
        title="GET IT DONE FOR ME →"
        style={styles.primaryCta}
        onPress={() => void onGetItDone()}
      />
      <SecondaryButton title="ASK A QUESTION FIRST" onPress={() => void onAskFirst()} />
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.md },
  logo: { marginBottom: spacing.lg },
  message: { marginBottom: spacing.xl },
  sectionLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.text.onBlueMuted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: spacing.md,
  },
  timeline: { marginBottom: spacing.xl },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing['2xl'],
  },
  primaryCta: { marginBottom: spacing.md },
});
