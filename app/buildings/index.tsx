import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { AppIcon } from '@/components/icons';
import { BlueScreen } from '@/components/common/BlueScreen';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import {
  BUILDING_STAGE_LABELS,
  type Building,
  type BuildingStage,
} from '@/types/building';
import { useBuildingStore, useRequestStore } from '@/store';
import { useTranslation } from '@/i18n/useTranslation';
import {
  buildingCardTitle,
  buildingStageSubtitle,
  CHECKS_BY_STAGE,
} from '@/utils/profileJourney';
import { colors, fontFamilies, radius, spacing } from '@/theme';

const STAGE_OPTIONS = Object.keys(BUILDING_STAGE_LABELS) as BuildingStage[];

export default function BuildingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const buildings = useBuildingStore((s) => s.buildings);
  const setActiveBuilding = useBuildingStore((s) => s.setActiveBuilding);
  const updateBuilding = useBuildingStore((s) => s.updateBuilding);
  const setStage = useBuildingStore((s) => s.setStage);
  const activeBuildingId = useBuildingStore((s) => s.activeBuildingId);
  const requests = useRequestStore((s) => s.requests);
  const [stageTarget, setStageTarget] = useState<Building | null>(null);

  const badge = `${buildings.length} ${t.buildings.buildingsCount}`;

  const requestsByCity = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of requests) {
      const key = r.city.trim().toLowerCase();
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [requests]);

  const onChangeStage = (stage: BuildingStage) => {
    if (!stageTarget) return;
    updateBuilding(stageTarget.id, {
      buildingStage: stage,
      // Keep historical requests; only refresh stage-linked progress display.
      completedChecks: stageTarget.buildingStage === stage ? stageTarget.completedChecks : [],
    });
    if (stageTarget.id === activeBuildingId) {
      setStage(stage);
    }
    setStageTarget(null);
  };

  return (
    <BlueScreen>
      <BlueStackHeader title={t.buildings.title} badge={badge} fallbackHref="/(tabs)/profile" />

      <View style={styles.intro}>
        <MrCheckerCharacter expression="explaining" size={72} framed />
        <SpeechBubble text={t.buildings.speech} tail="left" style={styles.bubble} />
      </View>

      {buildings.map((b) => {
        const totalChecks = CHECKS_BY_STAGE[b.buildingStage] ?? 4;
        const learned = Math.min(b.completedChecks.length, totalChecks);
        const percent = Math.round((learned / totalChecks) * 100);
        const requestCount = b.city.trim()
          ? requestsByCity.get(b.city.trim().toLowerCase()) ?? 0
          : requests.length;

        return (
          <WhiteCard key={b.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.iconBox}>
                {b.buildingStage === 'buying' ? (
                  <AppIcon name="homeType" size={20} color={colors.brand.electric} />
                ) : (
                  <AppIcon name="constructionSite" size={20} color={colors.brand.electric} />
                )}
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>{buildingCardTitle(b)}</Text>
                <Text style={styles.cardSub}>{buildingStageSubtitle(b)}</Text>
              </View>
              {b.isActive ? (
                <View style={styles.onHome}>
                  <Text style={styles.onHomeText}>{t.buildings.onHome}</Text>
                </View>
              ) : (
                <Pressable style={styles.showHome} onPress={() => setActiveBuilding(b.id)}>
                  <Text style={styles.showHomeText}>{t.buildings.showOnHome}</Text>
                </Pressable>
              )}
            </View>

            <View style={styles.progressHead}>
              <Text style={styles.progressLabel}>
                {learned} of {totalChecks} {t.buildings.checksLearned}
              </Text>
              <Text style={styles.progressLabel}>{percent}%</Text>
            </View>
            <View style={styles.bar}>
              <View style={[styles.barFill, { width: `${percent}%` }]} />
            </View>

            <View style={styles.cardFooter}>
              <Pressable style={styles.footerAction} onPress={() => setStageTarget(b)}>
                <AppIcon name="pencil" size={14} color={colors.brand.electric} />
                <Text style={styles.footerText}>{t.buildings.changeStage}</Text>
              </Pressable>
              <Pressable
                onPress={() =>
                  router.push(
                    b.city.trim()
                      ? { pathname: '/(tabs)/requests', params: { city: b.city } }
                      : '/(tabs)/requests',
                  )
                }
              >
                <Text style={styles.requests}>
                  {t.buildings.requests} ({requestCount})
                </Text>
              </Pressable>
            </View>
          </WhiteCard>
        );
      })}

      <Pressable style={styles.addBtn} onPress={() => router.push('/buildings/add')}>
        <AppIcon name="plus" size={18} color={colors.white} />
        <Text style={styles.addText}>{t.buildings.addBuilding}</Text>
      </Pressable>
      <Text style={styles.addNote}>{t.buildings.addNote}</Text>

      <Modal
        visible={Boolean(stageTarget)}
        transparent
        animationType="slide"
        onRequestClose={() => setStageTarget(null)}
      >
        <Pressable style={styles.sheetBackdrop} onPress={() => setStageTarget(null)}>
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.sheetHead}>
              <Text style={styles.sheetTitle}>{t.buildings.changeStage}</Text>
              <Pressable onPress={() => setStageTarget(null)} hitSlop={12}>
                <AppIcon name="close" size={22} color={colors.text.secondary} />
              </Pressable>
            </View>
            <Text style={styles.sheetHint}>
              Same stages as onboarding. Requests for this building are kept.
            </Text>
            {STAGE_OPTIONS.map((stage) => {
              const selected = stageTarget?.buildingStage === stage;
              return (
                <Pressable
                  key={stage}
                  style={[styles.stageRow, selected && styles.stageRowOn]}
                  onPress={() => onChangeStage(stage)}
                >
                  <Text style={[styles.stageRowText, selected && styles.stageRowTextOn]}>
                    {BUILDING_STAGE_LABELS[stage]}
                  </Text>
                  {selected ? <AppIcon name="check" size={18} color={colors.brand.electric} /> : null}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  intro: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  bubble: { flex: 1, marginBottom: spacing.md },
  card: { marginBottom: spacing.md },
  cardTop: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { flex: 1 },
  cardTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.brand.navy,
  },
  cardSub: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: 4,
  },
  onHome: {
    backgroundColor: colors.brand.electric,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  onHomeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.white,
  },
  showHome: {
    borderWidth: 1.5,
    borderColor: colors.brand.electric,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  showHomeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 9,
    color: colors.brand.electric,
  },
  progressHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  progressLabel: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.text.secondary,
  },
  bar: {
    height: 8,
    backgroundColor: colors.brand.light,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.brand.electric,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  footerAction: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  footerText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.brand.electric,
  },
  requests: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.text.secondary,
  },
  addBtn: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.75)',
    borderRadius: radius.lg,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  addText: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.white,
  },
  addNote: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.onBlueMuted,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(16,26,58,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  sheetHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sheetTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.brand.navy,
  },
  sheetHint: {
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  stageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  stageRowOn: {
    backgroundColor: colors.brand.light,
    marginHorizontal: -spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
  },
  stageRowText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    color: colors.text.primary,
    flex: 1,
    paddingRight: spacing.md,
  },
  stageRowTextOn: {
    color: colors.brand.electric,
  },
});
