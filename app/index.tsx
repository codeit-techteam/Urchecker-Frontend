import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/theme';
import { useAuthStore } from '@/store';

export default function AppEntry() {
  const router = useRouter();
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const hasOnboarded = useAuthStore((s) => s.hasOnboarded);

  useEffect(() => {
    // Cover the case where persist finished before this screen mounted.
    if (useAuthStore.persist.hasHydrated() && !useAuthStore.getState().isHydrated) {
      useAuthStore.getState().setHydrated();
    }

    const unsub = useAuthStore.persist.onFinishHydration(() => {
      useAuthStore.getState().setHydrated();
    });

    // Absolute fallback so the blue spinner never sticks.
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

  useEffect(() => {
    if (!isHydrated) return;
    if (!hasOnboarded) {
      router.replace('/(onboarding)/splash');
    } else {
      router.replace('/(tabs)/home');
    }
  }, [isHydrated, hasOnboarded, router]);

  return (
    <View style={styles.container}>
      <ActivityIndicator color={colors.white} size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
