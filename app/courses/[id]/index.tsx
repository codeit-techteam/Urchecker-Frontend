import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getCourseById } from '@/services/university/course.service';
import { getFirstIncompleteLesson } from '@/services/university/lesson.service';
import { useUniversityStore } from '@/store';
import { colors } from '@/theme';

export default function CourseEntryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const getCompletedLessonIds = useUniversityStore((s) => s.getCompletedLessonIds);
  const isCourseComplete = useUniversityStore((s) => s.isCourseComplete);
  const setActiveCourseLesson = useUniversityStore((s) => s.setActiveCourseLesson);
  const course = getCourseById(id);

  useEffect(() => {
    if (!course) {
      router.replace('/courses');
      return;
    }

    if (isCourseComplete(course.id)) {
      router.replace(`/certificates/${course.id}`);
      return;
    }

    const lesson =
      getFirstIncompleteLesson(course.id, getCompletedLessonIds(course.id)) ??
      course.lessons[0];

    if (!lesson) {
      router.replace('/courses');
      return;
    }

    setActiveCourseLesson(course.id, lesson.id);
    router.replace(`/courses/${course.id}/lesson/${lesson.id}`);
  }, [course, getCompletedLessonIds, isCourseComplete, router, setActiveCourseLesson]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.brand.electric, justifyContent: 'center' }}>
      <ActivityIndicator color={colors.white} />
    </View>
  );
}
