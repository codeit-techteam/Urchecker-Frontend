import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Pause, Play } from 'lucide-react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { YellowHighlight } from '@/components/speech-bubbles/YellowHighlight';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import { useAuthStore } from '@/store';

const INTRO_DURATION_LABEL = '0:30';
/** No hosted intro video asset yet — keep playback honest. */
const INTRO_VIDEO_URI: string | null = null;

function CrackIcon({ size = 28, color = colors.brand.navy }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path
        d="M16 3 L13 10 L17 14 L12 20 L16 24 L14 29"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M13 10 L9 12 M17 14 L21 13 M12 20 L8 22"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function DropIcon({ size = 28, color = colors.brand.navy }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path
        d="M16 4 C16 4 8 14 8 20 C8 24.4 11.6 28 16 28 C20.4 28 24 24.4 24 20 C24 14 16 4 16 4 Z"
        stroke={color}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Path
        d="M13.5 21 C13.5 23 14.7 24.5 16.5 24.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function TiltIcon({ size = 28, color = colors.brand.navy }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path
        d="M10 28 L14 6 L22 8 L18 28 Z"
        stroke={color}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Line x1="7" y1="28" x2="25" y2="28" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
  );
}

function HouseCrackArt({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 320 160">
      <Rect x="0" y="0" width="320" height="160" fill={colors.brand.light} />
      <Circle cx="48" cy="36" r="1.6" fill={colors.white} opacity={0.9} />
      <Circle cx="92" cy="22" r="1.2" fill={colors.white} opacity={0.75} />
      <Circle cx="250" cy="30" r="1.4" fill={colors.white} opacity={0.85} />
      <Circle cx="280" cy="54" r="1.1" fill={colors.white} opacity={0.7} />
      <Circle cx="210" cy="18" r="1.3" fill={colors.white} opacity={0.8} />
      <Path
        d="M96 108 L160 52 L224 108 Z"
        stroke={colors.brand.electric}
        strokeWidth={3}
        fill="none"
        strokeLinejoin="round"
      />
      <Rect
        x="112"
        y="108"
        width="96"
        height="34"
        stroke={colors.brand.electric}
        strokeWidth={3}
        fill="none"
      />
      <Rect x="148" y="118" width="24" height="24" stroke={colors.brand.electric} strokeWidth={2.5} fill="none" />
      <Path
        d="M198 78 L192 92 L200 102 L194 116 L202 128"
        stroke={colors.brand.electric}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

const ISSUES = [
  { shout: 'CRACK!', label: 'WALL CRACK', Icon: CrackIcon },
  { shout: 'DRIP!', label: 'DAMP PATCH', Icon: DropIcon },
  { shout: 'SINK!', label: 'TILTING WALL', Icon: TiltIcon },
] as const;

export default function WhyChecksScreen() {
  const router = useRouter();
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const navigating = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [showPlaceholder, setShowPlaceholder] = useState(false);

  const contentWidth = Math.max(280, windowWidth - spacing.lg * 2);
  const headingSize = windowWidth < 360 ? 22 : windowWidth < 400 ? 24 : 26;
  const characterSize = Math.min(128, Math.max(100, Math.round(contentWidth * 0.28)));
  const videoHeight = Math.min(168, Math.max(128, Math.round(contentWidth * 0.42)));
  const compact = windowHeight < 720;

  const startJourney = useCallback(() => {
    if (navigating.current) return;
    navigating.current = true;
    router.push('/(onboarding)/how-it-works');
  }, [router]);

  const skipIntro = useCallback(() => {
    if (navigating.current) return;
    navigating.current = true;
    completeOnboarding();
    router.replace('/(tabs)/home');
  }, [completeOnboarding, router]);

  const onPlayPress = useCallback(() => {
    if (!INTRO_VIDEO_URI) {
      setShowPlaceholder(true);
      setPlaying((prev) => !prev);
      return;
    }
    setPlaying((prev) => !prev);
  }, []);

  const placeholderNote = useMemo(
    () =>
      INTRO_VIDEO_URI
        ? null
        : 'Intro video asset not configured yet. Thumbnail + controls are wired for when the source is added.',
    [],
  );

  return (
    <BlueScreen scroll={false} contentStyle={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          compact && styles.scrollContentCompact,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <UrCheckerLogo size="sm" />

        <View style={styles.headline}>
          <Text style={[styles.headingLine, { fontSize: headingSize, lineHeight: headingSize + 6 }]}>
            MOST BUILDINGS ARE
          </Text>
          <View style={styles.headlineRow}>
            <YellowHighlight text="NEVER" fontSize={headingSize} />
            <Text style={[styles.headingLine, { fontSize: headingSize, lineHeight: headingSize + 6 }]}>
              {' '}
              PROPERLY
            </Text>
          </View>
          <Text style={[styles.headingLine, { fontSize: headingSize, lineHeight: headingSize + 6 }]}>
            CHECKED.
          </Text>
        </View>

        <View style={styles.issueRow}>
          {ISSUES.map(({ shout, label, Icon }) => (
            <WhiteCard key={label} style={styles.issueCard} padding={spacing.md}>
              <Text style={styles.issueShout} numberOfLines={1}>
                {shout}
              </Text>
              <View style={styles.issueIcon}>
                <Icon size={compact ? 24 : 28} color={colors.brand.navy} />
              </View>
              <Text style={styles.issueLabel} numberOfLines={2}>
                {label}
              </Text>
            </WhiteCard>
          ))}
        </View>

        <WhiteCard style={styles.videoCard} padding={0}>
          <Pressable
            onPress={onPlayPress}
            accessibilityRole="button"
            accessibilityLabel={playing ? 'Pause intro video' : 'Play intro video'}
            style={[styles.videoInner, { height: videoHeight }]}
          >
            <Text style={styles.epLabel}>EP 00 · INTRO</Text>
            <View style={styles.thumbWrap} pointerEvents="none">
              <HouseCrackArt width={contentWidth} height={videoHeight} />
            </View>

            {showPlaceholder && playing ? (
              <View style={styles.placeholderOverlay}>
                <Text style={styles.placeholderTitle}>INTRO VIDEO</Text>
                <Text style={styles.placeholderBody}>{placeholderNote}</Text>
              </View>
            ) : null}

            <View style={styles.playOverlay} pointerEvents="none">
              <View style={styles.playCircle}>
                {playing ? (
                  <Pause color={colors.white} size={22} fill={colors.white} />
                ) : (
                  <Play color={colors.white} size={22} fill={colors.white} />
                )}
              </View>
            </View>

            <View style={styles.durationPill}>
              <Text style={styles.durationText}>{INTRO_DURATION_LABEL}</Text>
            </View>
          </Pressable>
        </WhiteCard>

        <MrCheckerMessage
          message="PROBLEMS HIDE UNTIL IT'S TOO LATE. LET ME SHOW YOU WHERE TO LOOK."
          expression="explaining"
          characterSize={characterSize}
          style={styles.mrRow}
        />
      </ScrollView>

      <View style={styles.bottomActions}>
        <PrimaryButton title="START THE JOURNEY →" onPress={startJourney} />
        <Pressable
          onPress={skipIntro}
          accessibilityRole="button"
          hitSlop={12}
          style={styles.skipHit}
        >
          <Text style={styles.skip}>Skip intro</Text>
        </Pressable>
      </View>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    gap: spacing.lg,
    paddingBottom: spacing.lg,
    flexGrow: 1,
  },
  scrollContentCompact: {
    gap: spacing.md,
  },
  headline: {
    gap: spacing.xs,
  },
  headlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  headingLine: {
    fontFamily: fontFamilies.bold,
    color: colors.white,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  issueRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  issueCard: {
    flex: 1,
    alignItems: 'center',
    minHeight: 108,
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  issueShout: {
    fontFamily: fontFamilies.bold,
    fontStyle: 'italic',
    fontSize: 14,
    color: colors.brand.electric,
  },
  issueIcon: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  issueLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 9,
    textAlign: 'center',
    color: colors.brand.navy,
    textTransform: 'uppercase',
  },
  videoCard: {
    overflow: 'hidden',
    borderRadius: radius.card,
  },
  videoInner: {
    backgroundColor: colors.brand.light,
    justifyContent: 'center',
  },
  thumbWrap: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  epLabel: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    zIndex: 3,
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.brand.electric,
    textTransform: 'uppercase',
    backgroundColor: 'rgba(238,241,255,0.92)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  playOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  playCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.brand.electric,
    borderWidth: 3,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationPill: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    zIndex: 3,
    backgroundColor: colors.brand.navy,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  durationText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.white,
  },
  placeholderOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(16,26,58,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    zIndex: 1,
  },
  placeholderTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.white,
    marginBottom: spacing.xs,
    letterSpacing: 0.4,
  },
  placeholderBody: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    lineHeight: 17,
    color: colors.text.onBlueMuted,
    textAlign: 'center',
  },
  mrRow: {
    marginTop: spacing.xs,
  },
  bottomActions: {
    gap: spacing.sm,
    paddingTop: spacing.md,
    width: '100%',
  },
  skipHit: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skip: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.white,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});
