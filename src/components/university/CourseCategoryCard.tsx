import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon, type AppIconName } from '@/components/icons';
import type { CourseCategory } from '@/types';
import { colors, fontFamilies, radius, shadows, spacing } from '@/theme';

const ICONS: Record<CourseCategory['icon'], AppIconName> = {
  plot: 'plot',
  construction: 'construction',
  home: 'homeType',
  verified: 'shieldCheck',
};

type Props = {
  category: CourseCategory;
  onPress: () => void;
};

export function CourseCategoryCard({ category, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${category.title}, ${category.courseCount} course${category.courseCount === 1 ? '' : 's'}`}
      style={styles.pressable}
    >
      {({ pressed }) => (
        <View style={[styles.card, shadows.sm, pressed && styles.pressed]}>
          <View style={styles.iconBox}>
            <AppIcon name={ICONS[category.icon]} size={22} color={colors.brand.electric} />
          </View>
          <Text style={styles.title} numberOfLines={2}>
            {category.title}
          </Text>
          <Text style={styles.count}>
            {category.courseCount} course{category.courseCount === 1 ? '' : 's'}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    marginRight: spacing.sm,
  },
  card: {
    width: 118,
    minHeight: 128,
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.brand.navy,
    paddingHorizontal: 12,
    paddingVertical: spacing.md,
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.92,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    lineHeight: 17,
    color: colors.brand.navy,
  },
  count: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: 4,
  },
});
