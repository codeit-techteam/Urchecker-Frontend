import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { AppIcon } from '@/components/icons';
import { LessonCard } from './LessonCard';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import type { Lesson } from '@/types/lesson';

type Props = {
  lessons: Lesson[];
  completedIds: Set<string>;
  activeLessonId: string | null;
  onPressLesson: (lesson: Lesson) => void;
  style?: ViewStyle;
};

const NODE_SIZE = 28;
const NODE_COL_WIDTH = 28;

export function LessonTimeline({
  lessons,
  completedIds,
  activeLessonId,
  onPressLesson,
  style,
}: Props) {
  const firstIncompleteIndex = lessons.findIndex((l) => !completedIds.has(l.id));

  return (
    <View style={[styles.roadmap, style]}>
      <View style={styles.timelineLine} pointerEvents="none" />
      {lessons.map((lesson, index) => {
        const isDone = completedIds.has(lesson.id);
        const isActive =
          !isDone &&
          (activeLessonId === lesson.id ||
            index === (firstIncompleteIndex === -1 ? lessons.length - 1 : firstIncompleteIndex));
        const showStartBadge =
          !isDone && isActive && (index === 0 || firstIncompleteIndex === index);

        return (
          <View key={lesson.id} style={styles.lessonRow}>
            <View style={styles.nodeCol}>
              <View
                style={[
                  styles.node,
                  isActive && styles.nodeActive,
                  !isDone && !isActive && styles.nodeFuture,
                  isDone && styles.nodeDone,
                ]}
              >
                {isDone ? (
                  <AppIcon name="check" color={colors.white} size={13} strokeWidth={2.6} />
                ) : isActive ? (
                  <AppIcon name="play" color={colors.brand.electric} size={13} filled />
                ) : (
                  <Text style={styles.nodeNum}>{lesson.episodeNumber}</Text>
                )}
              </View>
            </View>

            <View style={styles.cardWrap}>
              <LessonCard
                lesson={lesson}
                showStartBadge={showStartBadge}
                onPress={() => onPressLesson(lesson)}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  roadmap: {
    position: 'relative',
    width: '100%',
    gap: spacing.md,
  },
  timelineLine: {
    position: 'absolute',
    left: NODE_COL_WIDTH / 2,
    top: 30,
    bottom: 30,
    width: 0,
    borderStyle: 'dashed',
    borderLeftWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    width: '100%',
    gap: spacing.sm,
  },
  nodeCol: {
    width: NODE_COL_WIDTH,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 28,
  },
  node: {
    width: NODE_SIZE,
    height: NODE_SIZE,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    backgroundColor: colors.brand.electric,
  },
  nodeActive: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.white,
  },
  nodeFuture: {
    backgroundColor: 'rgba(48,72,255,0.45)',
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  nodeDone: {
    backgroundColor: colors.status.success,
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  nodeNum: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.white,
  },
  cardWrap: {
    flex: 1,
    minWidth: 0,
  },
});
