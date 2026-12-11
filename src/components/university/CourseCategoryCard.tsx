import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Construction, Home, Layers, ShieldCheck, type LucideIcon } from 'lucide-react-native';
import { WhiteCard } from '@/components/cards/WhiteCard';
import type { CourseCategory } from '@/types';
import { colors, fontFamilies, radius, spacing } from '@/theme';

const ICONS: Record<CourseCategory['icon'], LucideIcon> = {
  plot: Layers,
  construction: Construction,
  home: Home,
  verified: ShieldCheck,
};

type Props = {
  category: CourseCategory;
  onPress: () => void;
};

export function CourseCategoryCard({ category, onPress }: Props) {
  const Icon = ICONS[category.icon];
  return (
    <WhiteCard style={styles.card} bordered onPress={onPress}>
      <View style={styles.iconBox}>
        <Icon size={22} color={colors.brand.electric} />
      </View>
      <Text style={styles.title}>{category.title}</Text>
      <Text style={styles.count}>
        {category.courseCount} course{category.courseCount === 1 ? '' : 's'}
      </Text>
    </WhiteCard>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 140,
    marginRight: spacing.sm,
    borderBottomWidth: 3,
    borderColor: colors.brand.navy,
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
    color: colors.brand.navy,
  },
  count: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: 4,
  },
});
