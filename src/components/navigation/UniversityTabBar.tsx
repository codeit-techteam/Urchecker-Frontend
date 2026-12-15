import React from 'react';
import { useRouter } from 'expo-router';
import { StandaloneTabBar, type AppTabKey } from '@/components/navigation/AppTabBar';

type TabKey = AppTabKey;

type Props = {
  active?: TabKey;
};

const HREF: Record<TabKey, string> = {
  home: '/(tabs)/home',
  requests: '/(tabs)/requests',
  ask: '/(tabs)/ask',
  university: '/(tabs)/university',
  profile: '/(tabs)/profile',
};

/** Mirrors the main tab bar for University stack screens that still show tabs in the wireframe. */
export function UniversityTabBar({ active = 'university' }: Props) {
  const router = useRouter();

  return (
    <StandaloneTabBar
      active={active}
      onPress={(key) => router.replace(HREF[key] as never)}
    />
  );
}
