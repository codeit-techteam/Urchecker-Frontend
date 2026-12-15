import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontFamilies, radius, shadows, spacing } from '@/theme';

type Props = {
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
};

export function EngineerActionCard({ label, icon, onPress }: Props) {
  // NativeWind drops Pressable `style` when it is a function — keep visuals on View.
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.pressable}
    >
      {({ pressed }) => (
        <View style={[styles.card, pressed && styles.pressed]}>
          <View style={styles.iconWell}>{icon}</View>
          <Text style={styles.label} numberOfLines={2}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
    minWidth: 0,
  },
  card: {
    flex: 1,
    minHeight: 116,
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border.light,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    ...shadows.sm,
  },
  iconWell: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    lineHeight: 17,
    color: colors.brand.navy,
    textAlign: 'center',
    paddingHorizontal: 2,
    width: '100%',
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
});
