import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { AppIcon, type AppIconName } from '@/components/icons';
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

const STAGES: { key: BuildingStage; icon: AppIconName; fullWidth?: boolean }[] = [
  { key: 'plot', icon: 'plot' },
  { key: 'planning', icon: 'planning' },
  { key: 'construction', icon: 'construction' },
  { key: 'buying', icon: 'purchase' },
  { key: 'built', icon: 'homeType', fullWidth: true },
];

const TYPES = Object.keys(BUILDING_TYPE_LABELS) as BuildingType[];

export default function BuildingStageScreen() {
  const router = useRouter();
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const selectedStage = useBuildingStore((s) => s.selectedStage);
  const selectedType = useBuildingStore((s) => s.selectedType);
  const setStage = useBuildingStore((s) => s.setStage);
  const setType = useBuildingStore((s) => s.setType);
  const ensureOnboardingBuilding = useBuildingStore((s) => s.ensureOnboardingBuilding);
  const [validationError, setValidationError] = useState<string | null>(null);
  const { width } = useWindowDimensions();
  const contentWidth = width - spacing.lg * 2;
  const characterSize = Math.round(
    width < 360
      ? Math.min(136, Math.max(120, contentWidth * 0.4))
      : Math.min(168, Math.max(142, contentWidth * 0.42)),
  );

  const finish = () => {
    if (!selectedStage || !selectedType) {
      setValidationError('Choose a building stage and a building type to continue.');
      return;
    }
    setValidationError(null);
    ensureOnboardingBuilding();
    completeOnboarding();
    router.replace('/(tabs)/home');
  };

  const renderStageCard = (
    key: BuildingStage,
    icon: AppIconName,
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
            <AppIcon name="check" color={colors.white} size={12} strokeWidth={3} />
          </View>
        ) : null}
        <AppIcon
          name={icon}
          color={selected ? colors.brand.electric : colors.white}
          size={26}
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
              text="So tell me, at what stage is your building / property right now?"
              tail="right"
              style={styles.bubble}
            />
          </View>
          <View
            style={[
              styles.characterSlot,
              { width: characterSize + 4, minHeight: Math.round(characterSize * (410 / 246)) },
            ]}
          >
            <View
              pointerEvents="none"
              style={[
                styles.characterGlow,
                {
                  width: characterSize * 1.15,
                  height: characterSize * 1.15,
                  borderRadius: characterSize,
                },
              ]}
            />
            <MrCheckerCharacter
              expression="thinking"
              size={characterSize}
              style={styles.character}
            />
          </View>
        </View>
        <Text style={styles.hint}>Pick one. You can change it later.</Text>

        <View style={styles.grid}>
          <View style={styles.row}>
            {halfStages.slice(0, 2).map(({ key, icon }) =>
              renderStageCard(key, icon),
            )}
          </View>
          <View style={styles.row}>
            {halfStages.slice(2, 4).map(({ key, icon }) =>
              renderStageCard(key, icon),
            )}
          </View>
          {fullStages.map(({ key, icon }) => renderStageCard(key, icon, true))}
        </View>

        <Text style={styles.typeHeading}>Building type</Text>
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
                  <AppIcon name="check" color={colors.brand.electric}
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

      {validationError ? <Text style={styles.validationError}>{validationError}</Text> : null}
      <PrimaryButton
        title="Show me the checks →"
        onPress={finish}
        style={styles.cta}
      />
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  logo: {
    marginBottom: spacing.sm,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.sm,
  },
  intro: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 0,
    overflow: 'visible',
    paddingTop: spacing.xs,
  },
  introCopy: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    paddingBottom: spacing.xl,
    paddingRight: spacing.xs,
    zIndex: 1,
  },
  bubble: {
    maxWidth: '100%',
    alignSelf: 'stretch',
  },
  characterSlot: {
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'visible',
  },
  characterGlow: {
    position: 'absolute',
    bottom: 28,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  character: {
    flexShrink: 0,
    zIndex: 1,
  },
  hint: {
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: HINT_COLOR,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  grid: {
    gap: ROW_GAP,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: COLUMN_GAP,
    alignItems: 'stretch',
  },
  stageCard: {
    minHeight: 96,
    borderRadius: 22,
    borderWidth: 1.5,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  stageHalf: {
    flex: 1,
    minWidth: 0,
  },
  stageFull: {
    width: '100%',
    minHeight: 76,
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
    backgroundColor: 'rgba(255,255,255,0.12)',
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
    fontSize: 14,
    lineHeight: 18,
    color: colors.brand.navy,
    marginTop: spacing.sm,
    textAlign: 'center',
    width: '100%',
  },
  stageLabelGhost: {
    color: colors.white,
  },
  typeHeading: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.white,
    letterSpacing: 0.4,
    marginBottom: spacing.xs,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  typePill: {
    minHeight: 38,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: STAGE_BORDER,
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs + 2,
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
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    minHeight: 56,
  },
  validationError: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.brand.yellow,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
