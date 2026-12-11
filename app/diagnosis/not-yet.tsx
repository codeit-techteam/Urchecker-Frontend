import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { WhatHappensCard } from '@/components/service/WhatHappensCard';
import { lessonIdParams, useLessonIdParam } from '@/hooks/useLessonIdParam';
import { useReportStore } from '@/store';
import { colors, fontFamilies, spacing } from '@/theme';

const WHAT_HAPPENS = [
  'A verified lab visits your site',
  'Tests are done to standard',
  'You get the report explained simply',
] as const;

export default function DiagnosisNotYetScreen() {
  const router = useRouter();
  const lessonId = useLessonIdParam();
  const setRequestJourney = useReportStore((s) => s.setRequestJourney);
  const setLessonContext = useReportStore((s) => s.setLessonContext);
  const setSelectedService = useReportStore((s) => s.setSelectedService);

  useEffect(() => {
    setRequestJourney('not_yet');
    setSelectedService('NEW_TEST');
    setLessonContext({
      lessonId: lessonId ?? null,
      selectedCheckType: 'soil_test',
    });
  }, [lessonId, setLessonContext, setRequestJourney, setSelectedService]);

  return (
    <BlueScreen contentStyle={styles.content}>
      <UrCheckerLogo style={styles.logo} />

      <Text style={styles.eyebrow}>SOIL TEST · NO PROBLEM</Text>
      <Text style={styles.heading}>I&apos;LL GET IT DONE FOR YOU.</Text>

      <MrCheckerMessage
        message="MY VERIFIED LAB PARTNERS WILL TEST YOUR SOIL, AND I'LL EXPLAIN THE REPORT IN PLAIN WORDS."
        expression="welcoming"
        characterSize={108}
        framed
        style={styles.message}
      />

      <WhatHappensCard steps={WHAT_HAPPENS} style={styles.card} />

      <PrimaryButton
        title="GET MY SOIL TEST DONE →"
        style={styles.cta}
        onPress={() =>
          router.push({
            pathname: '/diagnosis/how-we-do-it',
            params: lessonIdParams(lessonId),
          })
        }
      />
      <Text style={styles.availability}>Live in Delhi NCR · More cities soon</Text>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
  },
  logo: {
    marginBottom: spacing.xl,
  },
  eyebrow: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.white,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  heading: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 28,
    lineHeight: 34,
    color: colors.white,
    textTransform: 'uppercase',
    marginBottom: spacing.xl,
  },
  message: {
    marginBottom: spacing.xl,
  },
  card: {
    marginBottom: spacing['2xl'],
  },
  cta: {
    marginBottom: spacing.md,
  },
  availability: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.white,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
});
