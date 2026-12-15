import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { colors, fontFamilies, spacing } from '@/theme';
import { useAuthStore } from '@/store';

export default function OnboardingSplashScreen() {
  const router = useRouter();
  const isAuthHydrated = useAuthStore((s) => s.isHydrated);
  const navigated = useRef(false);

  useEffect(() => {
    if (useAuthStore.persist.hasHydrated() && !useAuthStore.getState().isHydrated) {
      useAuthStore.getState().setHydrated();
    }
    const unsub = useAuthStore.persist.onFinishHydration(() => {
      useAuthStore.getState().setHydrated();
    });
    const timeout = setTimeout(() => {
      if (!useAuthStore.getState().isHydrated) {
        useAuthStore.getState().setHydrated();
      }
    }, 1500);
    return () => {
      unsub();
      clearTimeout(timeout);
    };
  }, []);

  const goNext = () => {
    if (navigated.current || !isAuthHydrated) return;
    navigated.current = true;
    // Splash always continues into the onboarding sequence.
    router.replace('/(onboarding)/why-checks');
  };

  return (
    <BlueScreen scroll={false} contentStyle={styles.content}>
      <UrCheckerLogo size="lg" style={styles.logo} />

      <Pressable style={styles.hero} onPress={goNext} accessibilityRole="button">
        <View style={styles.bubbles}>
          <SpeechBubble text="Hi, I'm Mr. Checker!" tail="none" />
        </View>
        <MrCheckerCharacter expression="welcoming" size={188} />
      </Pressable>

      <View style={styles.footer}>
        <PrimaryButton title="Let's go →" onPress={goNext} disabled={!isAuthHydrated} />
        <Text style={styles.tagline}>
          For any checks related to design, building & Construction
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
    paddingHorizontal: spacing.sm,
  },
});
