import React, { useEffect } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ClipboardList, FileText } from 'lucide-react-native';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { DiagnosisOptionCard } from '@/components/diagnosis/DiagnosisOptionCard';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { lessonIdParams, useLessonIdParam } from '@/hooks/useLessonIdParam';
import { useReportStore } from '@/store';
import { colors, fontFamilies, spacing } from '@/theme';

export default function DiagnosisHaveReportScreen() {
  const router = useRouter();
  const lessonId = useLessonIdParam();
  const hasReport = useReportStore((s) => s.hasReport);
  const setHasReport = useReportStore((s) => s.setHasReport);
  const setRequestJourney = useReportStore((s) => s.setRequestJourney);
  const setLessonContext = useReportStore((s) => s.setLessonContext);

  useEffect(() => {
    setRequestJourney('already_done');
    setLessonContext({ lessonId: lessonId ?? null });
  }, [lessonId, setLessonContext, setRequestJourney]);

  const onContinue = () => {
    if (!hasReport) {
      Alert.alert('Select an option', 'Tell us whether you have the report with you.');
      return;
    }
    if (hasReport === 'yes') {
      router.push({
        pathname: '/diagnosis/verify-report',
        params: lessonIdParams(lessonId),
      });
      return;
    }
    router.push({
      pathname: '/diagnosis/done-no-report',
      params: lessonIdParams(lessonId),
    });
  };

  return (
    <BlueScreen contentStyle={styles.content}>
      <UrCheckerLogo style={styles.logo} />

      <View style={styles.hero}>
        <View style={styles.heroCopy}>
          <SpeechBubble
            text="NICE! DO YOU HAVE THE REPORT WITH YOU?"
            tail="right"
            style={styles.bubble}
          />
          <Text style={styles.support}>Lots of people don&apos;t. That&apos;s okay.</Text>
        </View>
        <MrCheckerCharacter expression="thinking" size={128} style={styles.character} />
      </View>

      <View style={styles.options}>
        <DiagnosisOptionCard
          title="YES, I HAVE THE REPORT"
          icon={
            <FileText
              color={hasReport === 'yes' ? colors.brand.electric : colors.white}
              size={22}
            />
          }
          selected={hasReport === 'yes'}
          onPress={() => setHasReport('yes')}
        />
        <DiagnosisOptionCard
          title="NO, I DON'T HAVE IT"
          icon={
            <ClipboardList
              color={hasReport === 'no' ? colors.brand.electric : colors.white}
              size={22}
            />
          }
          selected={hasReport === 'no'}
          onPress={() => setHasReport('no')}
        />
      </View>

      <PrimaryButton
        title="CONTINUE →"
        style={styles.cta}
        disabled={!hasReport}
        onPress={onContinue}
      />
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.md },
  logo: { marginBottom: spacing['2xl'] },
  hero: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing['2xl'],
  },
  heroCopy: {
    flex: 1,
    paddingBottom: spacing.md,
  },
  bubble: {
    marginBottom: spacing.sm,
  },
  support: {
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text.onBlueMuted,
  },
  character: {
    marginBottom: -spacing.sm,
  },
  options: {
    gap: spacing.md,
    marginBottom: spacing['3xl'],
  },
  cta: {
    marginTop: 'auto',
  },
});
