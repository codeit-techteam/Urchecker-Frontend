import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
import { AppIcon } from '@/components/icons';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { useSettingsStore } from '@/store';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  episodeLabel: string;
  durationLabel: string;
  durationSeconds: number;
  captions?: string;
  videoUrl?: string;
  onProgress?: (progress: number, positionSec: number) => void;
  style?: ViewStyle;
};

/** Portrait stage matching the approved Screen 06 wireframe (near 4:5). */
const STAGE_ASPECT = 4 / 5;
/** Explaining art aspect (height / width) after the approved crop. */
const CHARACTER_ASPECT = 280 / 184;

function formatClock(sec: number) {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Home/lesson episode player without `expo-av` (removed from Expo Go).
 * Uses a timed mock scrubber so learning progress still works.
 */
export function VideoPlayer({
  episodeLabel,
  durationLabel,
  durationSeconds,
  captions,
  videoUrl: _videoUrl,
  onProgress,
  style,
}: Props) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const captionsAlwaysOn = useSettingsStore((s) => s.lessons.captionsAlwaysOn);
  const [playing, setPlaying] = useState(false);
  const [positionSec, setPositionSec] = useState(0);
  const [showCaptions, setShowCaptions] = useState(captionsAlwaysOn);
  const [trackWidth, setTrackWidth] = useState(1);
  const [stageWidth, setStageWidth] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const mockTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const positionRef = useRef(0);

  const clearMock = useCallback(() => {
    if (mockTimer.current) {
      clearInterval(mockTimer.current);
      mockTimer.current = null;
    }
  }, []);

  useEffect(() => () => clearMock(), [clearMock]);

  useEffect(() => {
    if (captionsAlwaysOn) setShowCaptions(true);
  }, [captionsAlwaysOn]);

  useEffect(() => {
    positionRef.current = positionSec;
  }, [positionSec]);

  const emitProgress = useCallback(
    (next: number) => {
      const progress = durationSeconds > 0 ? next / durationSeconds : 0;
      // Defer past React render so HomeTabScreen is never updated mid-render
      // (that LogBox overlay was covering the DONE, NEXT button).
      setTimeout(() => {
        onProgress?.(Math.min(1, progress), next);
      }, 0);
    },
    [durationSeconds, onProgress],
  );

  const startMockPlayback = useCallback(() => {
    clearMock();
    mockTimer.current = setInterval(() => {
      const prev = positionRef.current;
      const next = Math.min(durationSeconds, prev + 0.25);
      positionRef.current = next;
      setPositionSec(next);
      emitProgress(next);
      if (next >= durationSeconds) {
        clearMock();
        setPlaying(false);
      }
    }, 250);
  }, [clearMock, durationSeconds, emitProgress]);

  const togglePlay = useCallback(() => {
    if (playing) {
      clearMock();
      setPlaying(false);
      return;
    }
    if (positionRef.current >= durationSeconds) {
      positionRef.current = 0;
      setPositionSec(0);
      emitProgress(0);
    }
    setPlaying(true);
    startMockPlayback();
  }, [playing, clearMock, durationSeconds, emitProgress, startMockPlayback]);

  const seekToRatio = useCallback(
    (ratio: number) => {
      const next = Math.max(0, Math.min(durationSeconds, ratio * durationSeconds));
      positionRef.current = next;
      setPositionSec(next);
      emitProgress(next);
    },
    [durationSeconds, emitProgress],
  );

  const onStageLayout = useCallback((e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) setStageWidth(w);
  }, []);

  const progress = durationSeconds > 0 ? positionSec / durationSeconds : 0;

  const characterSize = useMemo(() => {
    const width = stageWidth > 0 ? stageWidth : Math.min(windowWidth - 48, 360);
    const stageHeight = width / STAGE_ASPECT;
    // Fit character height inside stage while preserving art aspect (contain).
    const maxHeight = stageHeight * 0.9;
    const maxWidth = width * 0.92;
    const byHeight = maxHeight / CHARACTER_ASPECT;
    const byWidth = maxWidth;
    return Math.max(120, Math.min(byHeight, byWidth));
  }, [stageWidth, windowWidth]);

  const renderStage = (isFullscreen: boolean) => (
    <View
      style={[styles.stage, isFullscreen && styles.stageFullscreen]}
      onLayout={isFullscreen ? undefined : onStageLayout}
    >
      <MrCheckerCharacter
        expression="explaining"
        size={
          isFullscreen
            ? Math.min(characterSize * 1.15, windowHeight * 0.42)
            : characterSize
        }
      />
    </View>
  );

  const renderControls = (isFullscreen: boolean) => (
    <>
      <View style={styles.epPill}>
        <Text style={styles.epPillText}>{episodeLabel}</Text>
      </View>

      {showCaptions && captions ? (
        <View style={[styles.captionBar, isFullscreen && styles.captionBarFullscreen]}>
          <Text style={styles.captionText}>{captions}</Text>
        </View>
      ) : null}

      <View style={styles.controls}>
        <Pressable
          onPress={togglePlay}
          style={styles.playBtn}
          accessibilityRole="button"
          accessibilityLabel={playing ? 'Pause' : 'Play'}
          hitSlop={6}
        >
          {playing ? (
            <AppIcon name="pause" color={colors.brand.navy} size={16} filled />
          ) : (
            <AppIcon name="play" color={colors.brand.navy} size={16} filled />
          )}
        </Pressable>

        <Pressable
          style={styles.progressHit}
          onLayout={(e: LayoutChangeEvent) =>
            setTrackWidth(e.nativeEvent.layout.width || 1)
          }
          onPress={(e) => seekToRatio(e.nativeEvent.locationX / trackWidth)}
          accessibilityRole="adjustable"
          accessibilityLabel="Seek"
        >
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(100, progress * 100)}%` },
              ]}
            />
          </View>
        </Pressable>

        <Text style={styles.timeText}>
          {formatClock(positionSec)} / {durationLabel}
        </Text>

        <Pressable
          onPress={() => setShowCaptions((v) => !v)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Toggle captions"
        >
          <AppIcon
            name="captions"
            color={showCaptions ? colors.white : 'rgba(255,255,255,0.45)'}
            size={18}
          />
        </Pressable>

        <Pressable
          onPress={() => setFullscreen((v) => !v)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? (
            <AppIcon name="minimize" color={colors.white} size={18} />
          ) : (
            <AppIcon name="maximize" color={colors.white} size={18} />
          )}
        </Pressable>
      </View>
    </>
  );

  return (
    <>
      <View style={[styles.card, style]}>
        {renderStage(false)}
        {renderControls(false)}
      </View>

      <Modal
        visible={fullscreen}
        animationType="fade"
        supportedOrientations={['portrait', 'landscape']}
        onRequestClose={() => setFullscreen(false)}
      >
        <View style={styles.fullscreenRoot}>
          <View style={styles.fullscreenCard}>
            {renderStage(true)}
            {renderControls(true)}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: colors.brand.light,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.white,
  },
  stage: {
    width: '100%',
    aspectRatio: STAGE_ASPECT,
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  stageFullscreen: {
    flex: 1,
    aspectRatio: undefined,
    height: undefined,
  },
  epPill: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.brand.navy,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    zIndex: 2,
  },
  epPillText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 10,
    color: colors.white,
  },
  captionBar: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: 62,
    backgroundColor: 'rgba(16,26,58,0.82)',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    zIndex: 2,
  },
  captionBarFullscreen: {
    bottom: 72,
  },
  captionText: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.white,
    textAlign: 'center',
    lineHeight: 17,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(16,26,58,0.94)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    minHeight: 48,
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressHit: {
    flex: 1,
    height: 28,
    justifyContent: 'center',
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.white,
  },
  timeText: {
    fontFamily: fontFamilies.medium,
    fontSize: 10,
    color: colors.white,
    minWidth: 64,
  },
  fullscreenRoot: {
    flex: 1,
    backgroundColor: colors.brand.navy,
    justifyContent: 'center',
    padding: spacing.md,
  },
  fullscreenCard: {
    flex: 1,
    backgroundColor: colors.brand.light,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.white,
  },
});
