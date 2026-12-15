import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlueScreen } from '@/components/common/BlueScreen';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { CourseCard } from '@/components/courses/CourseCard';
import { CourseFilterChips } from '@/components/courses/CourseFilterChips';
import { UniversityTabBar } from '@/components/navigation/UniversityTabBar';
import { MrCheckerSpeechBubble } from '@/components/university/MrCheckerSpeechBubble';
import {
  filterCourses,
  getCategoryById,
  getCoursesByCategory,
  type CourseFilter,
} from '@/services/university';
import { getFirstIncompleteLesson } from '@/services/university/lesson.service';
import { useUniversityStore } from '@/store';
import { spacing } from '@/theme';

export default function CourseListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { categoryId } = useLocalSearchParams<{ categoryId?: string }>();
  const selectedFilter = useUniversityStore((s) => s.selectedFilter);
  const setSelectedFilter = useUniversityStore((s) => s.setSelectedFilter);
  const setSelectedCategory = useUniversityStore((s) => s.setSelectedCategory);
  const courseProgressPercent = useUniversityStore((s) => s.courseProgressPercent);
  const completedCourseIds = useUniversityStore((s) => s.completedCourseIds);
  const completedLessonIdsByCourse = useUniversityStore((s) => s.completedLessonIdsByCourse);
  const setActiveCourseLesson = useUniversityStore((s) => s.setActiveCourseLesson);

  const resolvedCategoryId = categoryId ?? 'all';
  const category = getCategoryById(resolvedCategoryId);
  const title =
    resolvedCategoryId === 'all' || !category ? 'All courses' : category.title;

  const courses = useMemo(() => {
    const base = getCoursesByCategory(resolvedCategoryId);
    return filterCourses(base, selectedFilter);
  }, [resolvedCategoryId, selectedFilter]);

  const openCourse = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return;

    const done = completedLessonIdsByCourse[courseId] ?? [];
    const percent = courseProgressPercent[courseId] ?? 0;
    const isDone = completedCourseIds.includes(courseId) || percent >= 100;

    if (isDone) {
      router.push(`/certificates/${courseId}`);
      return;
    }

    const lesson = getFirstIncompleteLesson(courseId, done) ?? course.lessons[0];
    setActiveCourseLesson(courseId, lesson.id);
    router.push(`/courses/${courseId}/lesson/${lesson.id}`);
  };

  return (
    <View style={styles.root}>
      <BlueScreen
        edges={['top']}
        contentStyle={[
          styles.scroll,
          { paddingBottom: 96 + Math.max(insets.bottom, 8) },
        ]}
      >
        <BlueStackHeader
          title={title}
          badge={`${courses.length} course${courses.length === 1 ? '' : 's'}`}
          onBack={() => {
            setSelectedCategory(null);
            router.replace('/(tabs)/university');
          }}
        />

        <MrCheckerSpeechBubble
          text="PICK A COURSE. EACH LESSON TAKES 3 TO 6 MINUTES."
          expression="greeting"
          size={72}
          style={styles.intro}
        />

        <CourseFilterChips
          value={selectedFilter}
          onChange={(filter: CourseFilter) => setSelectedFilter(filter)}
        />

        <View style={styles.list}>
          {courses.map((course) => {
            const percent =
              courseProgressPercent[course.id] ??
              Math.round(
                ((completedLessonIdsByCourse[course.id]?.length ?? 0) /
                  Math.max(1, course.lessons.length)) *
                  100,
              );
            const done = completedCourseIds.includes(course.id) || percent >= 100;
            return (
              <CourseCard
                key={course.id}
                course={course}
                percent={percent}
                done={done}
                onPress={() => openCourse(course.id)}
              />
            );
          })}
        </View>
      </BlueScreen>
      <UniversityTabBar />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: {},
  intro: { marginBottom: spacing.lg },
  list: { marginTop: spacing.md, paddingBottom: spacing['2xl'] },
});
