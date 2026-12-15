import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/theme';
import { useAuthStore, useBuildingStore } from '@/store';

export default function AppEntry() {
  const router = useRouter();
  const isAuthHydrated = useAuthStore((s) => s.isHydrated);
  const isBuildingHydrated = useBuildingStore((s) => s.isHydrated);

  useEffect(() => {
    if (useAuthStore.persist.hasHydrated() && !useAuthStore.getState().isHydrated) {
      useAuthStore.getState().setHydrated();
    }
    if (useBuildingStore.persist.hasHydrated() && !useBuildingStore.getState().isHydrated) {
      useBuildingStore.getState().setHydrated();
    }

    const unsubAuth = useAuthStore.persist.onFinishHydration(() => {
      useAuthStore.getState().setHydrated();
    });
    const unsubBuildings = useBuildingStore.persist.onFinishHydration(() => {
      useBuildingStore.getState().setHydrated();
    });

    const timeout = setTimeout(() => {
      if (!useAuthStore.getState().isHydrated) {
        useAuthStore.getState().setHydrated();
      }
      if (!useBuildingStore.getState().isHydrated) {
        useBuildingStore.getState().setHydrated();
      }
    }, 1500);

    return () => {
      unsubAuth();
      unsubBuildings();
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    if (!isAuthHydrated || !isBuildingHydrated) return;
    // Every launch starts on the customer splash, then continues from there.
    router.replace('/(onboarding)/splash');
  }, [isAuthHydrated, isBuildingHydrated, router]);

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
