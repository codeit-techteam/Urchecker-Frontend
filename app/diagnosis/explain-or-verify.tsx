import React, { useEffect, useMemo } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppIcon } from '@/components/icons';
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
      <Text style={styles.eyebrow}>Your report</Text>
      <Text style={styles.heading}>Do you know what it really says?</Text>

      <View style={styles.introRow}>
        <SpeechBubble
          text="Reports are technical. My experts will explain yours simply."
          tail="right"
          style={styles.introBubble}
        />
        <View style={styles.characterSlot}>
          <MrCheckerCharacter expression="explaining" size={112} />
        </View>
      </View>

      <WhiteCard style={styles.gaugeCard}>
        <SoilStrengthGauge level={gauge.level} caption={gauge.caption} />
      </WhiteCard>

      <View style={styles.options}>
        <DiagnosisOptionCard
          title="Explain my report"
          subtitle="Plain words, in 24 hours"
          icon={
            <AppIcon name="ask" color={choice === 'explain_report' ? colors.brand.electric : colors.white}
              size={22}
            />
          }
          selected={choice === 'explain_report'}
          onPress={() => setExplainOrVerifyChoice('explain_report')}
        />
        <DiagnosisOptionCard
          title="Verify with an expert"
          subtitle="An independent engineer checks it"
          icon={
            <AppIcon name="shield" color={choice === 'verify_report' ? colors.brand.electric : colors.white}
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

      <PrimaryButton title="Continue →" onPress={() => void onContinue()} />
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
    marginBottom: spacing.sm,
  },
  heading: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 24,
    lineHeight: 30,
    color: colors.white,
    marginBottom: spacing.lg,
  },
  introRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xs,
    marginBottom: spacing.lg,
    overflow: 'visible',
  },
  characterSlot: {
    width: 116,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'visible',
  },
  introBubble: {
    flex: 1,
    minWidth: 0,
    marginBottom: spacing.md,
  },
  gaugeCard: { marginBottom: spacing.lg },
  options: { gap: spacing.md, marginBottom: spacing.lg },
  fileBar: { marginBottom: spacing.lg },
});
