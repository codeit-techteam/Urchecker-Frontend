import React, { useEffect, useMemo } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MessageCircle, Shield } from 'lucide-react-native';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { DiagnosisOptionCard } from '@/components/diagnosis/DiagnosisOptionCard';
import { SoilStrengthGauge } from '@/components/diagnosis/SoilStrengthGauge';
import { ReportFileCard } from '@/components/report/ReportFileCard';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { lessonIdParams, useLessonIdParam } from '@/hooks/useLessonIdParam';
import { reportService } from '@/services/report/report.service';
import { useReportStore } from '@/store';
import { colors, fontFamilies, spacing } from '@/theme';

export default function ExplainOrVerifyScreen() {
  const router = useRouter();
  const lessonId = useLessonIdParam();
  const uploadedDocument = useReportStore((s) => s.uploadedDocument);
  const clearUploadedDocument = useReportStore((s) => s.clearUploadedDocument);
  const choice = useReportStore((s) => s.explainOrVerifyChoice);
  const setExplainOrVerifyChoice = useReportStore((s) => s.setExplainOrVerifyChoice);
  const setReportStatus = useReportStore((s) => s.setReportStatus);
  const setLessonContext = useReportStore((s) => s.setLessonContext);

  const gauge = useMemo(() => reportService.getMockGaugeResult(), []);

  useEffect(() => {
    setLessonContext({ lessonId: lessonId ?? null });
    if (!choice) {
      setExplainOrVerifyChoice('explain_report');
    }
  }, [choice, lessonId, setExplainOrVerifyChoice, setLessonContext]);

  const onContinue = async () => {
    if (!choice) {
      Alert.alert('Select an option', 'Choose explain or verify to continue.');
      return;
    }

    if (choice === 'explain_report') {
      setReportStatus('PENDING_EXPLANATION');
      await reportService.mockRequestReportExplanation({
        documentId: uploadedDocument?.id,
        lessonId,
      });
      router.push({
        pathname: '/requests/form',
        params: {
          flow: 'explain_report',
          ...lessonIdParams(lessonId),
        },
      });
      return;
    }

    setReportStatus('PENDING_VERIFICATION');
    await reportService.mockRequestExpertVerification({
      documentId: uploadedDocument?.id,
      lessonId,
    });
    router.push({
      pathname: '/requests/form',
      params: {
        flow: 'verify_report',
        ...lessonIdParams(lessonId),
      },
    });
  };

  return (
    <BlueScreen contentStyle={styles.content}>
      <UrCheckerLogo style={styles.logo} />
      <Text style={styles.eyebrow}>YOUR REPORT</Text>
      <Text style={styles.heading}>DO YOU KNOW WHAT IT REALLY SAYS?</Text>

      <View style={styles.introRow}>
        <View style={styles.avatarWrap}>
          <MrCheckerCharacter expression="thinking" size={64} />
        </View>
        <SpeechBubble
          text="REPORTS ARE TECHNICAL. MY EXPERTS WILL EXPLAIN YOURS SIMPLY."
          tail="left"
          style={styles.introBubble}
        />
      </View>

      <WhiteCard style={styles.gaugeCard}>
        <SoilStrengthGauge level={gauge.level} caption={gauge.caption} />
      </WhiteCard>

      <View style={styles.options}>
        <DiagnosisOptionCard
          title="EXPLAIN MY REPORT"
          subtitle="Plain words, in 24 hours"
          icon={
            <MessageCircle
              color={choice === 'explain_report' ? colors.brand.electric : colors.white}
              size={22}
            />
          }
          selected={choice === 'explain_report'}
          onPress={() => setExplainOrVerifyChoice('explain_report')}
        />
        <DiagnosisOptionCard
          title="VERIFY WITH AN EXPERT"
          subtitle="An independent engineer checks it"
          icon={
            <Shield
              color={choice === 'verify_report' ? colors.brand.electric : colors.white}
              size={22}
            />
          }
          selected={choice === 'verify_report'}
          onPress={() => setExplainOrVerifyChoice('verify_report')}
        />
      </View>

      {uploadedDocument ? (
        <ReportFileCard
          document={uploadedDocument}
          onRemove={clearUploadedDocument}
          style={styles.fileBar}
        />
      ) : null}

      <PrimaryButton title="CONTINUE →" onPress={() => void onContinue()} />
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.md },
  logo: { marginBottom: spacing.lg },
  eyebrow: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: 'rgba(255,255,255,0.92)',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  heading: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 24,
    lineHeight: 30,
    color: colors.white,
    textTransform: 'uppercase',
    marginBottom: spacing.lg,
  },
  introRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  avatarWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'flex-end',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  introBubble: { flex: 1 },
  gaugeCard: { marginBottom: spacing.lg },
  options: { gap: spacing.md, marginBottom: spacing.lg },
  fileBar: { marginBottom: spacing.lg },
});
