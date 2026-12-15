import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { ContinueLearningCard } from '@/components/university/ContinueLearningCard';
import { CourseCategoryCard } from '@/components/university/CourseCategoryCard';
import { FreeGuideCard } from '@/components/university/FreeGuideCard';
import { MrCheckerSpeechBubble } from '@/components/university/MrCheckerSpeechBubble';
import { UniversityProgressCard } from '@/components/university/UniversityProgressCard';
import {
  findContinueCourse,
  getAllCourses,
  getGuides,
  getCategories,
} from '@/services/university';
import { useUniversityStore } from '@/store';
import { colors, fontFamilies, radius, spacing } from '@/theme';

export default function UniversityTabScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const completedCourseIds = useUniversityStore((s) => s.completedCourseIds);
  const courseProgressPercent = useUniversityStore((s) => s.courseProgressPercent);
  const completedLessonIdsByCourse = useUniversityStore((s) => s.completedLessonIdsByCourse);
  const badges = useUniversityStore((s) => s.badges);
  const setActiveCourseLesson = useUniversityStore((s) => s.setActiveCourseLesson);
  const setSelectedCategory = useUniversityStore((s) => s.setSelectedCategory);

  const courses = getAllCourses();
  const categories = getCategories();
  const guides = getGuides();

  const continueCourse = useMemo(
    () =>
      findContinueCourse(
        courses,
        courseProgressPercent,
        completedCourseIds,
        completedLessonIdsByCourse,
      ),
    [courses, courseProgressPercent, completedCourseIds, completedLessonIdsByCourse],
  );

  const continueLesson = useMemo(() => {
    if (!continueCourse) return null;
    const done = completedLessonIdsByCourse[continueCourse.id] ?? [];
    return (
      continueCourse.lessons.find((lesson) => !done.includes(lesson.id)) ??
      continueCourse.lessons[0]
    );
  }, [continueCourse, completedLessonIdsByCourse]);

  const continuePercent = continueCourse
    ? courseProgressPercent[continueCourse.id] ??
      Math.round(
        ((completedLessonIdsByCourse[continueCourse.id]?.length ?? 0) /
          Math.max(1, continueCourse.lessons.length)) *
          100,
      )
    : 0;

  const openContinue = () => {
    if (!continueCourse || !continueLesson) return;
    setActiveCourseLesson(continueCourse.id, continueLesson.id);
    router.push(`/courses/${continueCourse.id}/lesson/${continueLesson.id}`);
  };

  const openCategory = (categoryId: string) => {
    setSelectedCategory(categoryId);
    router.push({ pathname: '/courses', params: { categoryId } });
  };

  const openAllCourses = () => {
    setSelectedCategory('all');
    router.push({ pathname: '/courses', params: { categoryId: 'all' } });
  };

  return (
    <BlueScreen
      edges={['top']}
      contentStyle={[
        styles.content,
        { paddingBottom: 88 + Math.max(insets.bottom, 8) },
      ]}
    >
      <View style={styles.header}>
        <UrCheckerLogo size="md" />
        <Text style={styles.subtitle}>UrChecker University</Text>
      </View>

      <MrCheckerSpeechBubble
        text="SHORT COURSES AND FREE GUIDES. LEARN AT YOUR OWN PACE."
        style={styles.intro}
      />

      <UniversityProgressCard
        completedCourses={completedCourseIds.length}
        totalCourses={courses.length}
        badgeCount={badges.length}
        style={styles.progress}
      />

      {continueCourse && continueLesson ? (
        <ContinueLearningCard
          courseTitle={continueCourse.title}
          lessonLabel={`Lesson ${continueLesson.order} of ${continueCourse.lessonCount} · ${continueLesson.durationMinutes} min`}
          progressPercent={continuePercent}
          onPress={openContinue}
          style={styles.continue}
        />
      ) : (
        <View style={styles.completeCard}>
          <Text style={styles.completeTitle}>All courses complete</Text>
          <Text style={styles.completeBody}>
            Revisit a guide or start a new category whenever you like.
          </Text>
        </View>
      )}

      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Course categories</Text>
        <Pressable onPress={openAllCourses} hitSlop={8} accessibilityRole="button">
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.catScroll}
        contentContainerStyle={styles.catContent}
      >
        {categories.map((category) => (
          <CourseCategoryCard
            key={category.id}
            category={category}
            onPress={() => openCategory(category.id)}
          />
        ))}
      </ScrollView>

      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Free PDF guides</Text>
        <View style={styles.noSignup}>
          <Text style={styles.noSignupText}>No sign-up</Text>
        </View>
      </View>

      {guides.map((guide) => (
        <FreeGuideCard
          key={guide.id}
          guide={guide}
          onPress={() => router.push(`/courses/guides/${guide.id}`)}
        />
      ))}
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
  },
  header: {
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  subtitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    color: colors.white,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  intro: { marginBottom: spacing.md },
  progress: { marginBottom: spacing.lg },
  continue: { marginBottom: spacing.lg, marginTop: spacing.lg },
  completeCard: {
    backgroundColor: colors.white,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colors.brand.navy,
    padding: spacing.lg,
    marginBottom: spacing['2xl'],
  },
  completeTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.brand.navy,
  },
  completeBody: {
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    lineHeight: 18,
  },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.white,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  seeAll: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.white,
    textDecorationLine: 'underline',
    textTransform: 'uppercase',
  },
  catScroll: {
    marginHorizontal: -spacing.lg,
    marginBottom: spacing.lg,
  },
  catContent: {
    paddingHorizontal: spacing.lg,
    paddingRight: spacing.xl,
  },
  noSignup: {
    backgroundColor: colors.brand.navy,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
  },
  noSignupText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.white,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});
