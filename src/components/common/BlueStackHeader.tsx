import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { AppIcon } from '@/components/icons';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import { goBackOrReplace } from '@/utils/navigation';

type Props = {
  title: string;
  subtitle?: string;
  badge?: string;
  onBack?: () => void;
  fallbackHref?: Href;
  style?: ViewStyle;
};

export function BlueStackHeader({
  title,
  subtitle,
  badge,
  onBack,
  fallbackHref = '/(tabs)/home',
  style,
}: Props) {
  const router = useRouter();

  return (
    <View style={[styles.row, style]}>
      <Pressable
        accessibilityRole="button"
        onPress={onBack ?? (() => goBackOrReplace(router, fallbackHref))}
        style={styles.back}
        hitSlop={12}
      >
        <AppIcon name="chevronLeft" size={22} color={colors.white} strokeWidth={2.4} />
      </Pressable>
      <View style={styles.center}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : (
        <View style={styles.backPlaceholder} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backPlaceholder: {
    width: 40,
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    letterSpacing: 0.8,
    color: colors.white,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  subtitle: {
    marginTop: 4,
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.text.onBlueMuted,
    textAlign: 'center',
  },
  badge: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    maxWidth: 140,
  },
  badgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.brand.electric,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
});