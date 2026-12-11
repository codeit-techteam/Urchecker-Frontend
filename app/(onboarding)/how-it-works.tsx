import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Play, ShieldCheck, FileText } from 'lucide-react-native';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { colors, fontFamilies, radius, spacing } from '@/theme';

const STEPS = [
  {
    n: '1',
    title: 'LEARN THE CHECKS',
    body: 'Mr. Checker shows what to check at your stage, in 30-second clips.',
    Icon: Play,
  },
  {
    n: '2',
    title: 'GET THEM DONE',
    body: 'Verified engineers and labs do the check. Quote in 24–48 hours.',
    Icon: ShieldCheck,
  },
  {
    n: '3',
    title: 'UNDERSTAND YOUR REPORT',
    body: 'Results in plain words, with what to do next.',
    Icon: FileText,
  },
] as const;

export default function HowItWorksScreen() {
  const router = useRouter();

  return (
    <BlueScreen contentStyle={styles.content}>
      <UrCheckerLogo size="sm" />
      <View style={styles.pill}>
        <Text style={styles.pillText}>HOW URCHECKER WORKS</Text>
      </View>

      <Text style={styles.title}>THREE STEPS TO{'\n'}A SAFE BUILDING.</Text>

      <View style={styles.steps}>
        {STEPS.map(({ n, title, body, Icon }) => (
          <WhiteCard key={n} style={styles.stepCard}>
            <View style={styles.stepIcon}>
              <Text style={styles.stepNum}>{n}</Text>
              <Icon color={colors.white} size={14} />
            </View>
            <View style={styles.stepBody}>
              <Text style={styles.stepTitle}>{title}</Text>
              <Text style={styles.stepDesc}>{body}</Text>
            </View>
          </WhiteCard>
        ))}
      </View>

      <MrCheckerMessage
        message="I'LL BE WITH YOU AT EVERY STEP."
        expression="greeting"
        characterSize={100}
        style={styles.mr}
      />

      <PrimaryButton
        title="NEXT →"
        onPress={() => router.push('/(onboarding)/building-stage')}
        style={styles.cta}
      />
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
  },
  pill: {
    alignSelf: 'flex-start',
    borderWidth: 1.5,
    borderColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginTop: spacing.lg,
  },
  pillText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.white,
    letterSpacing: 0.4,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 26,
    lineHeight: 32,
    color: colors.white,
    textTransform: 'uppercase',
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  steps: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.brand.electric,
    borderWidth: 2,
    borderColor: colors.brand.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNum: {
    position: 'absolute',
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.white,
    top: 6,
    left: 14,
  },
  stepBody: {
    flex: 1,
  },
  stepTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.brand.navy,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  stepDesc: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.secondary,
    lineHeight: 17,
  },
  mr: {
    marginBottom: spacing['2xl'],
  },
  cta: {
    marginTop: 'auto',
  },
});