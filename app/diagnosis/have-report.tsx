import React, { useEffect } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppIcon } from '@/components/icons';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { DiagnosisOptionCard } from '@/components/diagnosis/DiagnosisOptionCard';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { lessonIdParams, useLessonIdParam } from '@/hooks/useLessonIdParam';
import { ReportUpload } from '@/components/report/ReportUpload';
import { useReportStore } from '@/store';
import { colors, fontFamilies, spacing } from '@/theme';

export default function DiagnosisHaveReportScreen() {
  const router = useRouter();
  const lessonId = useLessonIdParam();
  const hasReport = useReportStore((s) => s.hasReport);
  const uploadedDocument = useReportStore((s) => s.uploadedDocument);
  const setHasReport = useReportStore((s) => s.setHasReport);
  const setUploadedDocument = useReportStore((s) => s.setUploadedDocument);
  const clearUploadedDocument = useReportStore((s) => s.clearUploadedDocument);
  const setRequestJourney = useReportStore((s) => s.setRequestJourney);
  const setLessonContext = useReportStore((s) => s.setLessonContext);

  const canContinue =
    hasReport === 'no' || (hasReport === 'yes' && Boolean(uploadedDocument?.readable));

  const helper = !hasReport
    ? 'Choose an option to continue.'
    : hasReport === 'yes' && !uploadedDocument?.readable
      ? 'Upload the report to continue.'
      : null;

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
      if (!uploadedDocument?.readable) {
        Alert.alert(
          'Add your report',
          'Upload a readable PDF or JPEG, or take a photo. Maximum file size is 1 MB.',
        );
        return;
      }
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
    <BlueScreen scroll={false} contentStyle={styles.content}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <UrCheckerLogo style={styles.logo} />

        <View style={styles.hero}>
          <View style={styles.heroCopy}>
            <SpeechBubble
              text="Nice! Do you have the report with you?"
              tail="right"
              style={styles.bubble}
            />
            <Text style={styles.support}>Lots of people don&apos;t. That&apos;s okay.</Text>
          </View>
          <View style={styles.characterSlot}>
            <MrCheckerCharacter expression="explaining" size={128} />
          </View>
        </View>

        <View style={styles.options}>
          <DiagnosisOptionCard
            title="Yes, I have the report"
            subtitle="Upload a PDF, photo, or scan"
            icon={
              <AppIcon name="pdf" color={hasReport === 'yes' ? colors.brand.electric : colors.white}
                size={22}
              />
            }
            selected={hasReport === 'yes'}
            onPress={() => setHasReport('yes')}
          />
          <DiagnosisOptionCard
            title="No, I don't have it"
            subtitle="We can still help you get one done"
            icon={
              <AppIcon name="clipboard" color={hasReport === 'no' ? colors.brand.electric : colors.white}
                size={22}
              />
            }
            selected={hasReport === 'no'}
            onPress={() => {
              clearUploadedDocument();
              setHasReport('no');
            }}
          />
        </View>

        {hasReport === 'yes' ? (
          <ReportUpload
            required
            document={uploadedDocument}
            onSelected={setUploadedDocument}
            onCleared={clearUploadedDocument}
          />
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        {helper ? <Text style={styles.helper}>{helper}</Text> : null}
        <PrimaryButton
          title="Continue →"
          style={styles.cta}
          disabled={!canContinue}
          onPress={onContinue}
        />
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
    marginBottom: spacing.lg,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  heroCopy: {
    flex: 1,
    minWidth: 0,
    paddingBottom: spacing.md,
    zIndex: 1,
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
  characterSlot: {
    width: 132,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  options: {
    gap: spacing.md,
  },
  footer: {
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  helper: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.text.onBlueMuted,
    textAlign: 'center',
  },
  cta: {
    opacity: 1,
  },
});
