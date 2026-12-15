import React, { useEffect, useMemo } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/icons';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { YellowHighlight } from '@/components/speech-bubbles/YellowHighlight';
import {
  downloadCertificate,
  formatCertificateDate,
  getCourseById,
  getRecommendedNextCourse,
} from '@/services/university';
import { useAuthStore, useUniversityStore } from '@/store';
import { colors, fontFamilies, radius, spacing } from '@/theme';

export default function CertificateScreen() {
  const router = useRouter();
  const { courseId } = useLocalSearchParams<{ courseId: string }>();
  const user = useAuthStore((s) => s.user);
  const markCourseComplete = useUniversityStore((s) => s.markCourseComplete);
  const certificatesByCourse = useUniversityStore((s) => s.certificatesByCourse);
  const setActiveCourseLesson = useUniversityStore((s) => s.setActiveCourseLesson);

  const course = getCourseById(courseId) ?? getCourseById('course-soil');
  const displayName = user?.name?.trim() || 'UrChecker learner';
  const firstName = displayName.split(' ')[0] || displayName;

  useEffect(() => {
    if (!course) return;
    markCourseComplete(course.id, displayName);
  }, [course, displayName, markCourseComplete]);

  const certificate = course ? certificatesByCourse[course.id] : undefined;
  const nextCourse = course ? getRecommendedNextCourse(course.id) : undefined;

  const dateLabel = useMemo(() => {
    if (certificate?.issuedAt) return formatCertificateDate(certificate.issuedAt);
    return formatCertificateDate(new Date().toISOString());
  }, [certificate?.issuedAt]);

  if (!course) return null;

  const onDownload = async () => {
    const cert =
      certificate ??
      markCourseComplete(course.id, displayName);
    if (!cert) {
      Alert.alert('Certificate unavailable', 'Complete the course to generate a certificate.');
      return;
    }
    try {
      await downloadCertificate(cert);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not export certificate';
      Alert.alert('Download failed', message);
    }
  };

  const startNext = () => {
    if (!nextCourse?.lessons[0]) return;
    setActiveCourseLesson(nextCourse.id, nextCourse.lessons[0].id);
    router.push(`/courses/${nextCourse.id}/lesson/${nextCourse.lessons[0].id}`);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.inner} showsVerticalScrollIndicator={false}>
        <View style={styles.rays} pointerEvents="none" />
        <UrCheckerLogo style={styles.logo} />

        <View style={styles.hero}>
          <View style={styles.boomWrap}>
            <YellowHighlight text="BOOM!" style={styles.boom} />
            <Text style={styles.courseDone}>Course done!</Text>
          </View>
          <MrCheckerCharacter expression="greeting" size={110} />
        </View>

        <SpeechBubble
          text={`WELL DONE, ${firstName.toUpperCase()}! HERE'S YOUR BADGE.`}
          tail="bottom"
          style={styles.bubble}
        />

        <WhiteCard style={styles.certCard} bordered>
          <View style={styles.certRow}>
            <View style={styles.badge}>
              <AppIcon name="check" size={24} color={colors.white} />
            </View>
            <View style={styles.certText}>
              <Text style={styles.certLabel}>Certificate earned</Text>
              <Text style={styles.certTitle}>{course.title}</Text>
              <Text style={styles.certMeta}>
                {displayName} · {dateLabel}
              </Text>
              {certificate?.isDemo ? (
                <Text style={styles.demoNote}>Demo certificate · not an accredited qualification</Text>
              ) : null}
            </View>
            <Pressable style={styles.download} onPress={() => void onDownload()}>
              <AppIcon name="download" size={20} color={colors.brand.electric} />
            </Pressable>
          </View>
        </WhiteCard>

        <WhiteCard style={styles.lessonsCard} bordered>
          <View style={styles.lessonsHead}>
            <Text style={styles.lessonsTitle}>Lessons completed</Text>
            <Text style={styles.lessonsCount}>
              {course.lessons.length} of {course.lessons.length}
            </Text>
          </View>
          {course.lessons.map((lesson, index) => (
            <View key={lesson.id} style={styles.lessonRow}>
              <View style={styles.checkCircle}>
                <AppIcon name="check" size={14} color={colors.white} />
              </View>
              <Text style={styles.lessonName}>
                {index + 1}. {lesson.title}
              </Text>
              <Text style={styles.lessonDur}>{lesson.duration}</Text>
            </View>
          ))}
        </WhiteCard>

        {nextCourse ? (
          <Pressable style={styles.upNext} onPress={startNext}>
            <View style={styles.upNextTextWrap}>
              <Text style={styles.upNextLabel}>Up next</Text>
              <Text style={styles.upNextText}>
                {nextCourse.title} · {nextCourse.duration} · {nextCourse.level.charAt(0).toUpperCase() + nextCourse.level.slice(1)}
              </Text>
            </View>
            <AppIcon name="arrowRight" size={18} color={colors.white} />
          </Pressable>
        ) : null}

        <View style={styles.footer}>
          <Pressable
            style={styles.ghostBtn}
            onPress={() => router.replace('/(tabs)/university')}
          >
            <Text style={styles.ghostText}>University</Text>
          </Pressable>
          <Pressable
            style={[styles.primaryBtn, !nextCourse && styles.primaryDisabled]}
            onPress={startNext}
            disabled={!nextCourse}
          >
            <Text style={styles.primaryText}>Start next →</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.brand.electric },
  inner: { paddingHorizontal: spacing.lg, paddingBottom: spacing['3xl'] },
  rays: {
    ...StyleSheet.absoluteFill,
    opacity: 0.18,
    backgroundColor: colors.brand.electricDeep,
  },
  logo: { marginBottom: spacing.md },
  hero: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  boomWrap: { flex: 1, paddingRight: spacing.md },
  boom: { marginBottom: spacing.sm },
  courseDone: {
    fontFamily: fontFamilies.bold,
    fontSize: 22,
    color: colors.white,
    textTransform: 'uppercase',
  },
  bubble: { marginBottom: spacing.lg },
  certCard: { marginBottom: spacing.lg, borderBottomWidth: 4 },
  certRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  badge: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
  },
  certText: { flex: 1 },
  certLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.brand.electric,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  certTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.brand.navy,
    textTransform: 'uppercase',
  },
  certMeta: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: 2,
  },
  demoNote: {
    marginTop: 4,
    fontFamily: fontFamilies.medium,
    fontSize: 10,
    color: colors.text.secondary,
  },
  download: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonsCard: { marginBottom: spacing.lg, borderBottomWidth: 4 },
  lessonsHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  lessonsTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.brand.electric,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  lessonsCount: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.brand.electric,
    textTransform: 'uppercase',
  },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    backgroundColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonName: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.text.primary,
  },
  lessonDur: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.secondary,
  },
  upNext: {
    marginBottom: spacing.lg,
    backgroundColor: 'rgba(16,26,58,0.35)',
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  upNextTextWrap: { flex: 1 },
  upNextLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.white,
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  upNextText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    color: colors.white,
  },
  footer: { flexDirection: 'row', gap: spacing.sm },
  ghostBtn: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.white,
    borderRadius: radius.pill,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostText: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.white,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  primaryBtn: {
    flex: 1.2,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 3,
    borderBottomColor: colors.brand.navy,
  },
  primaryDisabled: { opacity: 0.5 },
  primaryText: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.brand.electric,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});
