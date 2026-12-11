import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  GraduationCap,
  Home,
  ListChecks,
  MessageCircle,
  User,
  type LucideIcon,
} from 'lucide-react-native';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type TabKey = 'home' | 'requests' | 'ask' | 'university' | 'profile';

const TABS: { key: TabKey; label: string; href: string; Icon: LucideIcon }[] = [
  { key: 'home', label: 'Home', href: '/(tabs)/home', Icon: Home },
  { key: 'requests', label: 'Requests', href: '/(tabs)/requests', Icon: ListChecks },
  { key: 'ask', label: 'Ask', href: '/(tabs)/ask', Icon: MessageCircle },
  { key: 'university', label: 'University', href: '/(tabs)/university', Icon: GraduationCap },
  { key: 'profile', label: 'Profile', href: '/(tabs)/profile', Icon: User },
];

type Props = {
  active?: TabKey;
};

/** Mirrors the main tab bar for University stack screens that still show tabs in the wireframe. */
export function UniversityTabBar({ active = 'university' }: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      {TABS.map((tab) => {
        const isActive = tab.key === active;
        const Icon = tab.Icon;
        return (
          <Pressable
            key={tab.key}
            style={styles.item}
            onPress={() => router.replace(tab.href as never)}
          >
            <View style={[styles.iconWrap, isActive && styles.iconWrapActive]}>
              <Icon
                size={20}
                color={isActive ? colors.brand.electric : colors.tab.inactive}
                strokeWidth={isActive ? 2.4 : 2}
              />
            </View>
            <Text style={[styles.label, isActive && styles.labelActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  iconWrap: {
    width: 40,
    height: 32,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: colors.tab.activeBg,
  },
  label: {
    fontFamily: fontFamilies.semibold,
    fontSize: 9,
    color: colors.tab.inactive,
    textTransform: 'uppercase',
  },
  labelActive: {
    color: colors.brand.electric,
  },
});
