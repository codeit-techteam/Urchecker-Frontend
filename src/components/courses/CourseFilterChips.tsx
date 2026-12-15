import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import type { CourseFilter } from '@/services/university/course.service';
import { colors, fontFamilies, radius, spacing } from '@/theme';

const FILTERS: { key: CourseFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'beginner', label: 'Beginner' },
  { key: 'intermediate', label: 'Intermediate' },
  { key: 'pdf', label: 'With PDF' },
];

type Props = {
  value: CourseFilter;
  onChange: (filter: CourseFilter) => void;
};

export function CourseFilterChips({ value, onChange }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {FILTERS.map((filter) => {
        const active = value === filter.key;
        return (
          <Pressable
            key={filter.key}
            onPress={() => onChange(filter.key)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.text, active && styles.textActive]}>{filter.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  chip: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.75)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  chipActive: {
    backgroundColor: colors.white,
  },
  text: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.white,
    textTransform: 'uppercase',
  },
  textActive: {
    color: colors.brand.electric,
  },
});
