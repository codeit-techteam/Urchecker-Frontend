import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  title: string;
  subtitle?: string;
  badge?: string;
  onBack?: () => void;
  style?: ViewStyle;
};

export function BlueStackHeader({ title, subtitle, badge, onBack, style }: Props) {
  const router = useRouter();

  return (
    <View style={[styles.row, style]}>
      <Pressable
        accessibilityRole="button"
        onPress={onBack ?? (() => router.back())}
        style={styles.back}
        hitSlop={12}
      >
        <ChevronLeft size={22} color={colors.white} strokeWidth={2.5} />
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
    textTransform: 'uppercase',
    textAlign: 'center',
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
    maxWidth: 120,
  },
  badgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.brand.electric,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
});