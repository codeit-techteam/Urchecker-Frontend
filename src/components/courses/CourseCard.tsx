import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  Award,
  ClipboardList,
  Clock,
  FileText,
  HardHat,
  Home,
  Layers,
  type LucideIcon,
} from 'lucide-react-native';
import { WhiteCard } from '@/components/cards/WhiteCard';
import type { Course } from '@/types';
import { colors, fontFamilies, radius, spacing } from '@/theme';

const ICONS: Record<Course['icon'], LucideIcon> = {
  soil: Layers,
  report: FileText,
  approvals: ClipboardList,
  contractor: HardHat,
  safety: HardHat,
  home: Home,
};

type Props = {
  course: Course;
  percent: number;
  done: boolean;
  onPress: () => void;
};

export function CourseCard({ course, percent, done, onPress }: Props) {
  const Icon = ICONS[course.icon];
  const actionLabel = done ? 'Done' : percent > 0 ? `${percent}%` : 'Start';

  return (
    <WhiteCard style={styles.card} bordered onPress={onPress}>
      <View style={styles.top}>
        <View style={styles.icon}>
          <Icon size={20} color={colors.brand.electric} />
        </View>
        <View style={styles.body}>
          <Text style={styles.title}>{course.title}</Text>
          <View style={styles.metaRow}>
            <Clock size={14} color={colors.text.secondary} />
            <Text style={styles.meta}>{course.duration}</Text>
            <View style={styles.level}>
              <Text style={styles.levelText}>{course.level}</Text>
            </View>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.meta}>{course.lessonCount} lessons</Text>
            {course.hasPdf ? (
              <View style={styles.pdf}>
                <Text style={styles.pdfText}>PDF</Text>
              </View>
            ) : null}
          </View>
        </View>
        {done ? (
          <View style={styles.doneCol}>
            <Award size={18} color={colors.brand.electric} />
            <Text style={styles.doneText}>Done</Text>
          </View>
        ) : (
          <Text style={percent > 0 ? styles.percent : styles.start}>{actionLabel}</Text>
        )}
      </View>
      {(percent > 0 || done) && (
        <View style={styles.bar}>
          <View style={[styles.barFill, { width: `${done ? 100 : percent}%` }]} />
        </View>
      )}
    </WhiteCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
    borderBottomWidth: 3,
    borderColor: colors.brand.navy,
  },
  top: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1 },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.brand.navy,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  meta: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.secondary,
  },
  level: {
    marginLeft: spacing.sm,
    backgroundColor: colors.brand.light,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  levelText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 10,
    color: colors.brand.electric,
    textTransform: 'uppercase',
  },
  pdf: {
    marginLeft: spacing.sm,
    backgroundColor: colors.brand.light,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  pdfText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.brand.electric,
  },
  percent: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.brand.electric,
  },
  start: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.brand.electric,
    textTransform: 'uppercase',
  },
  doneCol: { alignItems: 'center', gap: 2 },
  doneText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.brand.electric,
    textTransform: 'uppercase',
  },
  bar: {
    marginTop: spacing.md,
    height: 6,
    backgroundColor: colors.brand.light,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.brand.electric,
  },
});
