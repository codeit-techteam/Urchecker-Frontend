import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { YellowHighlight } from '@/components/speech-bubbles/YellowHighlight';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { colors, fontFamilies, spacing } from '@/theme';

export default function OnboardingSplashScreen() {
  const router = useRouter();
  const navigated = useRef(false);

  const goNext = () => {
    if (navigated.current) return;
    navigated.current = true;
    router.push('/(onboarding)/why-checks');
  };

  useEffect(() => {
    // Auto-advance so the intro never feels stuck if the CTA is missed.
    const timer = setTimeout(goNext, 2800);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  return (
    <BlueScreen scroll={false} contentStyle={styles.content}>
      <UrCheckerLogo size="lg" style={styles.logo} />

      <Pressable style={styles.hero} onPress={goNext} accessibilityRole="button">
        <View style={styles.bubbles}>
          <SpeechBubble text="HI, I'M MR. CHECKER!" tail="none" />
          <YellowHighlight text="I'M YOUR MR. CHECKER." style={styles.highlight} />
        </View>
        <MrCheckerCharacter expression="greeting" size={180} framed />
      </Pressable>

      <View style={styles.footer}>
        <PrimaryButton title="LET'S GO →" onPress={goNext} />
        <Text style={styles.tagline}>
          For any building · plot · home · office · shop · factory
        </Text>
      </View>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: spacing.md,
  },
  logo: {
    alignSelf: 'center',
  },
  hero: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  bubbles: {
    alignItems: 'center',
    gap: spacing.sm,
    width: '100%',
    maxWidth: 320,
    marginBottom: spacing.md,
  },
  highlight: {
    marginTop: spacing.xs,
  },
  footer: {
    gap: spacing.md,
    paddingBottom: spacing.md,
    width: '100%',
  },
  tagline: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.onBlueMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});
