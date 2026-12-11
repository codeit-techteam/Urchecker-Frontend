import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Captions, Pause, Play } from 'lucide-react-native';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  titleHint?: string;
  durationMinutes: number;
  videoUrl?: string;
  onProgress?: (progress: number, positionSec: number) => void;
  style?: ViewStyle;
};

function formatClock(sec: number) {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Demo-safe lesson player. Avoids deprecated `expo-av` (ExponentAV is missing in
 * current Expo Go). Uses a timed mock scrubber so courses work without native AV.
 */
export function LessonVideoPlayer({
  titleHint,
  durationMinutes,
  videoUrl,
  onProgress,
  style,
}: Props) {
  const durationSeconds = Math.max(1, durationMinutes * 60);
  const [playing, setPlaying] = useState(false);
  const [positionSec, setPositionSec] = useState(0);
  const [showCaptions, setShowCaptions] = useState(true);
  const [trackWidth, setTrackWidth] = useState(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const positionRef = useRef(0);

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => clearTimer(), []);

  const emitProgress = useCallback(
    (next: number) => {
      // Defer past React render to avoid "update HomeTabScreen while rendering" LogBox.
      setTimeout(() => {
        onProgress?.(Math.min(1, next / durationSeconds), next);
      }, 0);
    },
    [durationSeconds, onProgress],
  );

  useEffect(() => {
    positionRef.current = positionSec;
  }, [positionSec]);

  const togglePlay = useCallback(() => {
    if (playing) {
      clearTimer();
      setPlaying(false);
      return;
    }
    if (positionRef.current >= durationSeconds) {
      positionRef.current = 0;
      setPositionSec(0);
      emitProgress(0);
    }
    clearTimer();
    timerRef.current = setInterval(() => {
      const prev = positionRef.current;
      const next = Math.min(durationSeconds, prev + 0.25);
      positionRef.current = next;
      setPositionSec(next);
      emitProgress(next);
      if (next >= durationSeconds) {
        clearTimer();
        setPlaying(false);
      }
    }, 250);
    setPlaying(true);
  }, [durationSeconds, emitProgress, playing]);

  const seekToRatio = (ratio: number) => {
    const next = Math.max(0, Math.min(durationSeconds, ratio * durationSeconds));
    positionRef.current = next;
    setPositionSec(next);
    emitProgress(next);
  };

  const progress = durationSeconds > 0 ? positionSec / durationSeconds : 0;

  return (
    <View style={[styles.card, style]}>
      <View style={styles.demoStage}>
        {titleHint ? <Text style={styles.hint}>{titleHint}</Text> : null}
        <MrCheckerCharacter expression="thinking" size={140} />
        <View style={styles.demoBadge}>
          <Text style={styles.demoBadgeText}>
            {videoUrl ? 'Preview player' : 'Demo player'}
          </Text>
        </View>
        {playing ? (
          <Text style={styles.demoNote}>
            {videoUrl
              ? 'Playback uses the in-app preview player (expo-av is not available in Expo Go).'
              : 'Demo mode — no hosted video yet. Progress still counts toward your lesson.'}
          </Text>
        ) : null}
      </View>

      <Pressable style={styles.playFab} onPress={togglePlay}>
        {playing ? (
          <Pause size={26} color={colors.white} fill={colors.white} />
        ) : (
          <Play size={26} color={colors.white} fill={colors.white} />
        )}
      </Pressable>

      <View style={styles.controls}>
        <Pressable
          style={styles.progressHit}
          onLayout={(e: LayoutChangeEvent) => setTrackWidth(e.nativeEvent.layout.width || 1)}
          onPress={(e) => seekToRatio(e.nativeEvent.locationX / trackWidth)}
        >
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.min(100, progress * 100)}%` }]} />
          </View>
        </Pressable>
        <Text style={styles.time}>
          {formatClock(positionSec)} / {formatClock(durationSeconds)}
        </Text>
        <Pressable onPress={() => setShowCaptions((v) => !v)} hitSlop={8}>
          <Captions
            color={showCaptions ? colors.white : 'rgba(255,255,255,0.45)'}
            size={18}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.brand.navy,
  },
  demoStage: {
    height: 200,
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  hint: {
    position: 'absolute',
    left: spacing.md,
    top: spacing.md,
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    color: colors.brand.navy,
  },
  demoBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: colors.brand.yellow,
    borderWidth: 2,
    borderColor: colors.brand.navy,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  demoBadgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.brand.navy,
    textTransform: 'uppercase',
  },
  demoNote: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.brand.navy,
    textAlign: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  playFab: {
    position: 'absolute',
    top: 72,
    alignSelf: 'center',
    left: '50%',
    marginLeft: -28,
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.brand.navy,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  progressHit: {
    flex: 1,
    height: 20,
    justifyContent: 'center',
  },
  track: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.white,
  },
  time: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.white,
    minWidth: 72,
  },
});
