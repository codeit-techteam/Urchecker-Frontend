import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Check,
  Compass,
  Hammer,
  Home,
  KeyRound,
  PencilRuler,
  type LucideIcon,
} from 'lucide-react-native';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import { useAuthStore, useBuildingStore } from '@/store';
import {
  BUILDING_STAGE_LABELS,
  BUILDING_TYPE_LABELS,
  type BuildingStage,
  type BuildingType,
} from '@/types/building';

const STAGE_BORDER = '#899AFF';
const HINT_COLOR = '#DCE3FF';
const COLUMN_GAP = 12;
const ROW_GAP = 12;

const STAGES: { key: BuildingStage; Icon: LucideIcon; fullWidth?: boolean }[] = [
  { key: 'plot', Icon: Compass },
  { key: 'planning', Icon: PencilRuler },
  { key: 'construction', Icon: Hammer },
  { key: 'buying', Icon: KeyRound },
  { key: 'built', Icon: Home, fullWidth: true },
];

const TYPES = Object.keys(BUILDING_TYPE_LABELS) as BuildingType[];

export default function BuildingStageScreen() {
  const router = useRouter();
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const selectedStage = useBuildingStore((s) => s.selectedStage);
  const selectedType = useBuildingStore((s) => s.selectedType);
  const setStage = useBuildingStore((s) => s.setStage);
  const setType = useBuildingStore((s) => s.setType);

  const finish = () => {
    if (!selectedStage || !selectedType) return;
    completeOnboarding();
    router.replace('/(tabs)/home');
  };

  const renderStageCard = (
    key: BuildingStage,
    Icon: LucideIcon,
    fullWidth = false,
  ) => {
    const selected = selectedStage === key;

    return (
      <Pressable
        key={key}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={() => setStage(key)}
        style={[
          styles.stageCard,
          fullWidth ? styles.stageFull : styles.stageHalf,
          selected ? styles.stageSelected : styles.stageGhost,
        ]}
      >
        {selected ? (
          <View style={styles.checkBadge}>
            <Check color={colors.white} size={12} strokeWidth={3} />
          </View>
        ) : null}
        <Icon
          color={selected ? colors.brand.electric : colors.white}
          size={24}
          strokeWidth={2}
        />
        <Text
          style={[styles.stageLabel, !selected && styles.stageLabelGhost]}
        >
          {BUILDING_STAGE_LABELS[key]}
        </Text>
      </Pressable>
    );
  };

  const halfStages = STAGES.filter((s) => !s.fullWidth);
  const fullStages = STAGES.filter((s) => s.fullWidth);

  return (
    <BlueScreen scroll={false} contentStyle={styles.screen}>
      <UrCheckerLogo size="sm" style={styles.logo} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <View style={styles.intro}>
          <View style={styles.introCopy}>
            <SpeechBubble
              text="SO TELL ME, WHERE IS YOUR BUILDING RIGHT NOW?"
              tail="right"
              style={styles.bubble}
            />
            <Text style={styles.hint}>Pick one. You can change it later.</Text>
          </View>
          <MrCheckerCharacter
            expression="thinking"
            size={100}
            style={styles.character}
          />
        </View>

        <View style={styles.grid}>
          <View style={styles.row}>
            {halfStages.slice(0, 2).map(({ key, Icon }) =>
              renderStageCard(key, Icon),
            )}
          </View>
          <View style={styles.row}>
            {halfStages.slice(2, 4).map(({ key, Icon }) =>
              renderStageCard(key, Icon),
            )}
          </View>
          {fullStages.map(({ key, Icon }) => renderStageCard(key, Icon, true))}
        </View>

        <Text style={styles.typeHeading}>BUILDING TYPE</Text>
        <View style={styles.typeRow}>
          {TYPES.map((type) => {
            const selected = selectedType === type;
            return (
              <Pressable
                key={type}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setType(type)}
                style={[styles.typePill, selected && styles.typePillSelected]}
              >
                {selected ? (
                  <Check
                    color={colors.brand.electric}
                    size={14}
                    strokeWidth={3}
                  />
                ) : null}
                <Text
                  style={[styles.typeText, selected && styles.typeTextSelected]}
                >
                  {BUILDING_TYPE_LABELS[type]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <PrimaryButton
        title="SHOW ME THE CHECKS →"
        onPress={finish}
        style={styles.cta}
      />
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: spacing['2xl'],
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  logo: {
    marginBottom: spacing.md,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.lg,
  },
  intro: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: spacing.xl,
    gap: spacing.md,
    overflow: 'visible',
  },
  introCopy: {
    flex: 1,
    minWidth: 0,
    paddingBottom: spacing.sm,
    zIndex: 1,
  },
  bubble: {
    maxWidth: '100%',
    alignSelf: 'stretch',
  },
  character: {
    flexShrink: 0,
    alignSelf: 'flex-end',
  },
  hint: {
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    lineHeight: 18,
    color: HINT_COLOR,
    marginTop: spacing.sm,
  },
  grid: {
    gap: ROW_GAP,
    marginBottom: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    gap: COLUMN_GAP,
    alignItems: 'stretch',
  },
  stageCard: {
    minHeight: 124,
    borderRadius: 20,
    borderWidth: 1.5,
    padding: spacing.lg,
    justifyContent: 'flex-start',
    position: 'relative',
    overflow: 'hidden',
  },
  stageHalf: {
    flex: 1,
    minWidth: 0,
  },
  stageFull: {
    width: '100%',
    minHeight: 108,
  },
  stageSelected: {
    backgroundColor: colors.white,
    borderColor: colors.white,
    shadowColor: colors.brand.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 3,
  },
  stageGhost: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: STAGE_BORDER,
  },
  checkBadge: {
    position: 'absolute',
    top: spacing.sm + 2,
    right: spacing.sm + 2,
    width: 22,
    height: 22,
    borderRadius: radius.full,
    backgroundColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  stageLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    lineHeight: 16,
    color: colors.brand.navy,
    textTransform: 'uppercase',
    marginTop: spacing.sm,
    flexShrink: 1,
  },
  stageLabelGhost: {
    color: colors.white,
  },
  typeHeading: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.white,
    letterSpacing: 0.4,
    marginBottom: spacing.md,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  typePill: {
    minHeight: 42,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: STAGE_BORDER,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  typePillSelected: {
    backgroundColor: colors.white,
    borderColor: colors.white,
  },
  typeText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    color: colors.white,
  },
  typeTextSelected: {
    color: colors.brand.electric,
  },
  cta: {
    marginTop: spacing.md,
    minHeight: 60,
  },
});
