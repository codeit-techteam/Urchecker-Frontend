import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/icons';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { YellowHighlight } from '@/components/speech-bubbles/YellowHighlight';
import {
  downloadGuide,
  getGuideById,
  openDownloadedGuide,
  shareGuide,
} from '@/services/university';
import { useUniversityStore } from '@/store';
import { colors, fontFamilies, radius, spacing } from '@/theme';

const width = Dimensions.get('window').width - spacing.lg * 2;

export default function PdfGuideScreen() {
  const { guideId } = useLocalSearchParams<{ guideId: string }>();
  const guide = getGuideById(guideId) ?? getGuideById('pdf-soil');
  const rememberGuide = useUniversityStore((s) => s.rememberGuide);
  const saveDownloadedGuide = useUniversityStore((s) => s.saveDownloadedGuide);
  const downloadedGuides = useUniversityStore((s) => s.downloadedGuides);

  const [page, setPage] = useState(0);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const listRef = useRef<FlatList<string>>(null);

  React.useEffect(() => {
    if (guide) rememberGuide(guide.id);
  }, [guide, rememberGuide]);

  const topicSummary = useMemo(() => {
    if (!guide || !selectedTopic) return null;
    return guide.topics.find((t) => t.id === selectedTopic)?.summary ?? null;
  }, [guide, selectedTopic]);

  if (!guide) return null;

  const alreadyDownloaded = downloadedGuides[guide.id];

  const onShare = async () => {
    try {
      await shareGuide(guide);
    } catch {
      // Share cancellations are handled inside the service.
    }
  };

  const onDownload = async () => {
    if (downloading) return;
    try {
      setDownloading(true);
      setProgress(0.15);
      const saved =
        alreadyDownloaded ??
        (await downloadGuide(guide, (value) => setProgress(value)));
      saveDownloadedGuide(saved);
      setProgress(1);
      Alert.alert(
        alreadyDownloaded ? 'Already downloaded' : 'Download complete',
        guide.isDemoDocument
          ? `${guide.title} saved (demo PDF asset). You can open or share it now.`
          : `${guide.title} is ready.`,
        [
          { text: 'Close', style: 'cancel' },
          {
            text: 'Open / Share',
            onPress: () => {
              void openDownloadedGuide(saved.localUri, guide.title);
            },
          },
        ],
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Download failed';
      Alert.alert('Download failed', message);
    } finally {
      setDownloading(false);
    }
  };

  const jumpToTopic = (topicId: string, pageIndex: number) => {
    setSelectedTopic(topicId);
    setPage(pageIndex);
    listRef.current?.scrollToIndex({ index: pageIndex, animated: true });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.inner}>
        <BlueStackHeader
          title="Free guide"
          badge={`PDF · ${guide.pages} pages`}
          fallbackHref="/(tabs)/university"
        />

        <Text style={styles.title}>{guide.title}</Text>
        <Text style={styles.sub}>
          By {guide.author} · {guide.fileSizeLabel} · Free for visitors and subscribers
        </Text>
        {guide.isDemoDocument ? (
          <Text style={styles.demoBanner}>
            Demo document preview · download uses a real sample PDF file
          </Text>
        ) : null}

        <View style={styles.stackWrap}>
          <View style={[styles.stackSheet, styles.stackBack]} />
          <View style={[styles.stackSheet, styles.stackMid]} />
          <FlatList
            ref={listRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            data={guide.pageContents}
            keyExtractor={(_, i) => `p-${i}`}
            getItemLayout={(_, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
            onMomentumScrollEnd={(e) => {
              const next = Math.round(e.nativeEvent.contentOffset.x / width);
              setPage(next);
            }}
            renderItem={({ item, index }) => (
              <View style={[styles.pageCard, { width }]}>
                <View style={styles.pageTop}>
                  <Text style={styles.pageBadge}>UrChecker University</Text>
                  <MrCheckerCharacter expression="explaining" size={40} avatar />
                </View>
                <Text style={styles.pageHead}>
                  {guide.pageTitles[index] ?? `Page ${index + 1}`}
                </Text>
                <Text style={styles.pageBody}>{item}</Text>
                {index === 0 ? (
                  <YellowHighlight text="FREE!" style={styles.freeSticker} />
                ) : null}
                <Text style={styles.pageNum}>
                  {index + 1} / {guide.pages}
                </Text>
              </View>
            )}
          />
        </View>

        <View style={styles.dotsRow}>
          {guide.pageContents.map((_, i) => (
            <View key={i} style={[styles.dot, page === i && styles.dotOn]} />
          ))}
          <Text style={styles.swipeHint}>Swipe to read</Text>
        </View>

        <View style={styles.tags}>
          {guide.topics.map((topic) => {
            const active = selectedTopic === topic.id;
            return (
              <Pressable
                key={topic.id}
                style={[styles.tag, active && styles.tagActive]}
                onPress={() => jumpToTopic(topic.id, topic.pageIndex)}
              >
                <Text style={[styles.tagText, active && styles.tagTextActive]}>
                  {topic.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {topicSummary ? <Text style={styles.topicSummary}>{topicSummary}</Text> : null}

        <Text style={styles.note}>No sign-up needed to read or download.</Text>

        {downloading ? (
          <View style={styles.progressRow}>
            <ActivityIndicator color={colors.white} />
            <Text style={styles.progressText}>
              Downloading… {Math.round(progress * 100)}%
            </Text>
          </View>
        ) : null}

        <View style={styles.actions}>
          <Pressable style={styles.shareBtn} onPress={() => void onShare()}>
            <AppIcon name="share" size={18} color={colors.white} />
            <Text style={styles.shareText}>Share</Text>
          </Pressable>
          <Pressable style={styles.downloadBtn} onPress={() => void onDownload()}>
            <AppIcon name="download" size={18} color={colors.brand.electric} />
            <Text style={styles.downloadText}>
              {alreadyDownloaded ? 'Open PDF' : 'Download PDF'}
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.brand.electric },
  inner: { flex: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 20,
    color: colors.white,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
  },
  sub: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.onBlueMuted,
    marginBottom: spacing.sm,
  },
  demoBanner: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.brand.yellow,
    marginBottom: spacing.md,
  },
  stackWrap: {
    marginBottom: spacing.md,
    position: 'relative',
  },
  stackSheet: {
    position: 'absolute',
    left: 10,
    right: 10,
    height: 280,
    borderRadius: radius.lg,
    backgroundColor: colors.brand.light,
    borderWidth: 1.5,
    borderColor: colors.brand.navy,
  },
  stackBack: {
    top: 14,
    opacity: 0.55,
    transform: [{ scale: 0.94 }],
  },
  stackMid: {
    top: 8,
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  pageCard: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    minHeight: 280,
    borderWidth: 2,
    borderColor: colors.brand.navy,
    marginRight: 0,
  },
  pageTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pageBadge: {
    fontFamily: fontFamilies.semibold,
    fontSize: 10,
    color: colors.brand.electric,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  pageHead: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.brand.navy,
    marginVertical: spacing.sm,
    textTransform: 'uppercase',
  },
  pageBody: {
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    color: colors.text.primary,
    lineHeight: 20,
  },
  freeSticker: {
    position: 'absolute',
    left: 12,
    bottom: 36,
    transform: [{ rotate: '-8deg' }],
  },
  pageNum: {
    position: 'absolute',
    bottom: spacing.md,
    right: spacing.md,
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.text.secondary,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  dotOn: { backgroundColor: colors.white, width: 20 },
  swipeHint: {
    marginLeft: 'auto',
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.onBlueMuted,
  },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  tag: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.7)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  tagActive: {
    backgroundColor: colors.white,
  },
  tagText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.white,
  },
  tagTextActive: {
    color: colors.brand.electric,
  },
  topicSummary: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.onBlueMuted,
    marginBottom: spacing.md,
  },
  note: {
    textAlign: 'center',
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.onBlueMuted,
    marginBottom: spacing.md,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  progressText: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.white,
  },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: 'auto' },
  shareBtn: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.white,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 56,
  },
  shareText: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.white,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  downloadBtn: {
    flex: 1.3,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 56,
    borderBottomWidth: 3,
    borderBottomColor: colors.brand.navy,
  },
  downloadText: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.brand.electric,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});
