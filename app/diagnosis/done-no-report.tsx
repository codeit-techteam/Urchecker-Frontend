import React, { useEffect } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MessageCircle, Shield } from 'lucide-react-native';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { DiagnosisOptionCard } from '@/components/diagnosis/DiagnosisOptionCard';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { lessonIdParams, useLessonIdParam } from '@/hooks/useLessonIdParam';
import { reportService } from '@/services/report/report.service';
import { useReportStore } from '@/store';
import { colors, fontFamilies, spacing } from '@/theme';

export default function DoneNoReportScreen() {
  const router = useRouter();
  const lessonId = useLessonIdParam();
  const action = useReportStore((s) => s.noReportAction);
  const setNoReportAction = useReportStore((s) => s.setNoReportAction);
  const setSelectedService = useReportStore((s) => s.setSelectedService);
  const setHasReport = useReportStore((s) => s.setHasReport);
  const setRequestJourney = useReportStore((s) => s.setRequestJourney);
  const setLessonContext = useReportStore((s) => s.setLessonContext);

  useEffect(() => {
    setHasReport('no');
    setRequestJourney('already_done');
    setLessonContext({ lessonId: lessonId ?? null });
    if (!action) {
      setNoReportAction('retest');
    }
  }, [
    action,
    lessonId,
    setHasReport,
    setLessonContext,
    setNoReportAction,
    setRequestJourney,
  ]);

  const onContinue = async () => {
    if (!action) {
      Alert.alert('Select an option', 'Choose how we can help you continue.');
      return;
    }

    if (action === 'retest') {
      setSelectedService('NEW_TEST');
      router.push({
        pathname: '/diagnosis/not-yet',
        params: lessonIdParams(lessonId),
      });
      return;
    }

    setSelectedService('TEAM_CALLBACK');
    await reportService.mockRequestEngineerCallback();
    router.push('/callbacks/book');
  };

  return (
    <BlueScreen contentStyle={styles.content}>
      <UrCheckerLogo style={styles.logo} />

      <View style={styles.hero}>
        <View style={styles.heroCopy}>
          <SpeechBubble text="NO REPORT? NO WORRIES." tail="right" style={styles.bubble} />
          <Text style={styles.hint}>
            Many people never get the lab sheet from their contractor.
          </Text>
        </View>
        <MrCheckerCharacter expression="thinking" size={120} />
      </View>

      <Text style={styles.heading}>DONE THE TEST, BUT NO REPORT?</Text>
      <Text style={styles.lead}>Here is how we can still help.</Text>

      <View style={styles.options}>
        <DiagnosisOptionCard
          title="GET THE CHECK DONE AGAIN"
          subtitle="Book a verified partner for a fresh test."
          icon={
            <Shield
              color={action === 'retest' ? colors.brand.electric : colors.white}
              size={22}
            />
          }
          selected={action === 'retest'}
          onPress={() => setNoReportAction('retest')}
        />
        <DiagnosisOptionCard
          title="TALK TO THE TEAM FIRST"
          subtitle="Ask Mr. Checker's engineers what to do."
          icon={
            <MessageCircle
              color={action === 'talk' ? colors.brand.electric : colors.white}
              size={22}
            />
          }
          selected={action === 'talk'}
          onPress={() => setNoReportAction('talk')}
        />
      </View>

      <PrimaryButton
        title="CONTINUE →"
        style={styles.cta}
        disabled={!action}
        onPress={() => void onContinue()}
      />
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.md },
  logo: { marginBottom: spacing.xl },
  hero: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  heroCopy: {
    flex: 1,
    paddingBottom: spacing.md,
  },
  bubble: { marginBottom: spacing.sm },
  hint: {
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255,255,255,0.88)',
  },
  heading: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 26,
    lineHeight: 32,
    color: colors.white,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  lead: {
    fontFamily: fontFamilies.regular,
    fontSize: 15,
    color: 'rgba(255,255,255,0.92)',
    marginBottom: spacing.xl,
  },
  options: { gap: spacing.md, marginBottom: spacing['3xl'] },
  cta: { marginTop: 'auto' },
});
