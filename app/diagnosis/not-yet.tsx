import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { WhatHappensCard } from '@/components/service/WhatHappensCard';
import { lessonIdParams, useLessonIdParam } from '@/hooks/useLessonIdParam';
import { checkFromLesson } from '@/utils/checkFromLesson';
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
  const check = checkFromLesson(lessonId);
  const setRequestJourney = useReportStore((s) => s.setRequestJourney);
  const setLessonContext = useReportStore((s) => s.setLessonContext);
  const setSelectedService = useReportStore((s) => s.setSelectedService);

  useEffect(() => {
    setRequestJourney('not_yet');
    setSelectedService('NEW_TEST');
    setLessonContext({
      lessonId: lessonId ?? null,
      selectedCheckType: check.checkType,
    });
  }, [check.checkType, lessonId, setLessonContext, setRequestJourney, setSelectedService]);

  return (
    <BlueScreen scroll={false} contentStyle={styles.content}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <UrCheckerLogo style={styles.logo} />

        <Text style={styles.eyebrow}>{check.lessonTitle} · No problem</Text>
        <Text style={styles.heading}>I&apos;ll get it done for you.</Text>

        <MrCheckerMessage
          message={`My verified partners will complete ${check.lessonTitle.toLowerCase()}, and I'll explain the report in plain words.`}
          expression="welcoming"
          characterSize={108}
          framed
          style={styles.message}
        />

        <WhatHappensCard steps={WHAT_HAPPENS} />
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title={`Get my ${check.lessonTitle.toLowerCase()} done →`}
          style={styles.cta}
          onPress={() =>
            router.push({
              pathname: '/diagnosis/how-we-do-it',
              params: lessonIdParams(lessonId),
            })
          }
        />
        <Text style={styles.availability}>Live in Delhi NCR · More cities soon</Text>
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
    paddingBottom: spacing.lg,
  },
  logo: {
    marginBottom: spacing.xl,
  },
  eyebrow: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.white,
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  heading: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 28,
    lineHeight: 34,
    color: colors.white,
    marginBottom: spacing.xl,
  },
  message: {
    marginBottom: spacing.xl,
  },
  footer: {
    paddingTop: spacing.md,
  },
  cta: {
    marginBottom: spacing.md,
  },
  availability: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.white,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
});
