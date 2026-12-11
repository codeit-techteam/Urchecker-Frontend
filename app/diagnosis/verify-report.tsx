import React, { useEffect, useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { ReportPreviewCard } from '@/components/report/ReportPreviewCard';
import { ReportUpload } from '@/components/report/ReportUpload';
import { lessonIdParams, useLessonIdParam } from '@/hooks/useLessonIdParam';
import { reportService } from '@/services/report/report.service';
import { useReportStore } from '@/store';
import { colors, fontFamilies, spacing } from '@/theme';

export default function VerifyReportScreen() {
  const router = useRouter();
  const lessonId = useLessonIdParam();
  const uploadedDocument = useReportStore((s) => s.uploadedDocument);
  const setUploadedDocument = useReportStore((s) => s.setUploadedDocument);
  const clearUploadedDocument = useReportStore((s) => s.clearUploadedDocument);
  const setRequestJourney = useReportStore((s) => s.setRequestJourney);
  const setHasReport = useReportStore((s) => s.setHasReport);
  const setLessonContext = useReportStore((s) => s.setLessonContext);
  const markVerificationPending = useReportStore((s) => s.markVerificationPending);

  const sample = useMemo(() => reportService.getSampleExplanation(), []);

  useEffect(() => {
    setRequestJourney('already_done');
    setHasReport('yes');
    setLessonContext({ lessonId: lessonId ?? null });
  }, [lessonId, setHasReport, setLessonContext, setRequestJourney]);

  const onVerify = async () => {
    if (uploadedDocument) {
      await reportService.mockUploadReport(uploadedDocument);
    }
    markVerificationPending();
    router.push({
      pathname: '/diagnosis/explain-or-verify',
      params: lessonIdParams(lessonId),
    });
  };

  return (
    <BlueScreen contentStyle={styles.content}>
      <UrCheckerLogo style={styles.logo} />
      <Text style={styles.eyebrow}>VERIFY YOUR REPORT</Text>
      <Text style={styles.heading}>DONE THE TEST? DO YOU KNOW WHAT IT SAYS?</Text>

      <ReportPreviewCard sample={sample} style={styles.compareCard} />

      <MrCheckerMessage
        message="MOST REPORTS ARE TOO TECHNICAL. LET AN INDEPENDENT EXPERT VERIFY YOURS."
        expression="explaining"
        characterSize={84}
        style={styles.message}
      />

      <ReportUpload
        document={uploadedDocument}
        onSelected={setUploadedDocument}
        onCleared={clearUploadedDocument}
        style={styles.upload}
      />

      <PrimaryButton
        title="VERIFY MY REPORT →"
        style={styles.cta}
        onPress={() => void onVerify()}
      />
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
    fontSize: 26,
    lineHeight: 32,
    color: colors.white,
    textTransform: 'uppercase',
    marginBottom: spacing.xl,
  },
  compareCard: { marginBottom: spacing.xl },
  message: { marginBottom: spacing.xl },
  upload: { marginBottom: spacing.lg },
  cta: { marginBottom: spacing.md },
});
