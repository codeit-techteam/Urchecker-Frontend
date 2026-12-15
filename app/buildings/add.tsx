import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { AppIcon, type AppIconName } from '@/components/icons';
import { BlueScreen } from '@/components/common/BlueScreen';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { useBuildingStore } from '@/store';
import {
  BUILDING_STAGE_LABELS,
  BUILDING_TYPE_LABELS,
  type BuildingStage,
  type BuildingType,
} from '@/types/building';
import { colors, fontFamilies, radius, spacing } from '@/theme';

const STAGE_BORDER = '#899AFF';
const HINT_COLOR = '#DCE3FF';

const STAGES: { key: BuildingStage; icon: AppIconName; fullWidth?: boolean }[] = [
  { key: 'plot', icon: 'plot' },
  { key: 'planning', icon: 'planning' },
  { key: 'construction', icon: 'construction' },
  { key: 'buying', icon: 'purchase' },
  { key: 'built', icon: 'homeType', fullWidth: true },
];

const TYPES = Object.keys(BUILDING_TYPE_LABELS) as BuildingType[];

/**
 * Reuses the same stage/type questions as onboarding when adding a building.
 */
export default function AddBuildingScreen() {
  const router = useRouter();
  const addBuilding = useBuildingStore((s) => s.addBuilding);

  const [stage, setStage] = useState<BuildingStage>('plot');
  const [type, setType] = useState<BuildingType>('home');
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [cityError, setCityError] = useState<string | null>(null);
  const [pinError, setPinError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const halfStages = STAGES.filter((item) => !item.fullWidth);
  const fullStages = STAGES.filter((item) => item.fullWidth);

  const onSave = () => {
    const nextCityError = city.trim().length < 2 ? 'Enter the city for this building.' : null;
    const nextPinError =
      pinCode && !/^\d{6}$/.test(pinCode) ? 'Enter a valid 6-digit pincode or leave it blank.' : null;
    setCityError(nextCityError);
    setPinError(nextPinError);
    if (nextCityError || nextPinError) return;

    setSaving(true);
    const name =
      stage === 'buying' ? 'My Flat' : stage === 'plot' ? 'My Plot' : `My ${BUILDING_TYPE_LABELS[type]}`;

    addBuilding({
      name,
      buildingStage: stage,
      buildingType: type,
      city: city.trim(),
      area: area.trim() || undefined,
      address: address.trim() || undefined,
      pinCode: pinCode.trim() || undefined,
      isActive: true,
      isHome: true,
    });

    setSaving(false);
    setSaved(true);
  };

  const renderStageCard = (key: BuildingStage, icon: AppIconName, fullWidth = false) => {
    const selected = stage === key;
    return (
      <Pressable
        key={key}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        accessibilityLabel={BUILDING_STAGE_LABELS[key]}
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
          size={24}
        />
        <Text style={[styles.stageLabel, !selected && styles.stageLabelGhost]}>
          {BUILDING_STAGE_LABELS[key]}
        </Text>
      </Pressable>
    );
  };

  return (
    <BlueScreen>
      <BlueStackHeader title="Add a building" fallbackHref="/buildings" />

      <View style={styles.intro}>
        <MrCheckerCharacter expression="thinking" size={72} />
        <SpeechBubble
          text="Same questions as onboarding — tell me about this building."
          tail="left"
          style={styles.bubble}
        />
      </View>

      {saved ? (
        <WhiteCard style={styles.savedCard}>
          <View style={styles.savedRow}>
            <View style={styles.savedIcon}>
              <AppIcon name="check" color={colors.white} size={16} strokeWidth={3} />
            </View>
            <View style={styles.savedCopy}>
              <Text style={styles.savedTitle}>Building added</Text>
              <Text style={styles.savedBody}>
                It is on Home now. You can switch buildings from My Buildings.
              </Text>
            </View>
          </View>
          <PrimaryButton
            title="View my buildings"
            onPress={() => router.replace('/buildings')}
            style={styles.savedCta}
          />
        </WhiteCard>
      ) : (
        <>
          <Text style={styles.section}>Where is this building right now?</Text>
          <Text style={styles.hint}>Pick one. You can change it later.</Text>
          <View style={styles.grid}>
            <View style={styles.row}>
              {halfStages.slice(0, 2).map(({ key, icon }) => renderStageCard(key, icon))}
            </View>
            <View style={styles.row}>
              {halfStages.slice(2, 4).map(({ key, icon }) => renderStageCard(key, icon))}
            </View>
            {fullStages.map(({ key, icon }) => renderStageCard(key, icon, true))}
          </View>

          <Text style={styles.section}>Building type</Text>
          <View style={styles.typeRow}>
            {TYPES.map((item) => {
              const selected = type === item;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setType(item)}
                  style={[styles.typePill, selected && styles.typePillOn]}
                >
                  {selected ? (
                    <AppIcon name="check" color={colors.brand.electric} size={14} strokeWidth={3} />
                  ) : null}
                  <Text style={[styles.typeText, selected && styles.typeTextOn]}>
                    {BUILDING_TYPE_LABELS[item]}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <WhiteCard style={styles.form}>
            <Text style={styles.fieldLabel}>City</Text>
            <TextInput
              style={[styles.input, cityError ? styles.inputError : null]}
              placeholder="City (e.g. Gurugram)"
              placeholderTextColor={colors.text.secondary}
              value={city}
              onChangeText={(value) => {
                setCity(value);
                if (cityError) setCityError(null);
              }}
              autoCapitalize="words"
            />
            {cityError ? <Text style={styles.errorText}>{cityError}</Text> : null}

            <Text style={styles.fieldLabel}>Area / sector</Text>
            <TextInput
              style={styles.input}
              placeholder="Optional"
              placeholderTextColor={colors.text.secondary}
              value={area}
              onChangeText={setArea}
            />

            <Text style={styles.fieldLabel}>Address</Text>
            <TextInput
              style={styles.input}
              placeholder="Optional"
              placeholderTextColor={colors.text.secondary}
              value={address}
              onChangeText={setAddress}
            />

            <Text style={styles.fieldLabel}>Pincode</Text>
            <TextInput
              style={[styles.input, pinError ? styles.inputError : null]}
              placeholder="Optional, 6 digits"
              placeholderTextColor={colors.text.secondary}
              value={pinCode}
              onChangeText={(value) => {
                setPinCode(value.replace(/\D/g, '').slice(0, 6));
                if (pinError) setPinError(null);
              }}
              keyboardType="number-pad"
              maxLength={6}
            />
            {pinError ? <Text style={styles.errorText}>{pinError}</Text> : null}
          </WhiteCard>

          <PrimaryButton
            title="Save building →"
            onPress={onSave}
            loading={saving}
            style={styles.cta}
          />
        </>
      )}
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  intro: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  bubble: { flex: 1, marginBottom: spacing.sm },
  section: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.white,
    marginBottom: spacing.xs,
  },
  hint: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    lineHeight: 16,
    color: HINT_COLOR,
    marginBottom: spacing.md,
  },
  grid: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'stretch',
  },
  stageCard: {
    minHeight: 108,
    borderRadius: 20,
    borderWidth: 1.5,
    padding: spacing.md,
    paddingRight: spacing.xl,
    justifyContent: 'flex-start',
    position: 'relative',
  },
  stageHalf: {
    flex: 1,
    minWidth: 0,
  },
  stageFull: {
    width: '100%',
    minHeight: 84,
  },
  stageSelected: {
    backgroundColor: colors.white,
    borderColor: colors.white,
  },
  stageGhost: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: STAGE_BORDER,
  },
  checkBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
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
    fontSize: 13,
    lineHeight: 17,
    color: colors.brand.navy,
    marginTop: spacing.sm,
  },
  stageLabelGhost: {
    color: colors.white,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  typePill: {
    minHeight: 42,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: STAGE_BORDER,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  typePillOn: {
    backgroundColor: colors.white,
    borderColor: colors.white,
  },
  typeText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    color: colors.white,
  },
  typeTextOn: {
    color: colors.brand.electric,
  },
  form: { gap: spacing.xs, marginBottom: spacing.lg },
  fieldLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.brand.navy,
    marginTop: spacing.xs,
  },
  input: {
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    fontFamily: fontFamilies.regular,
    fontSize: 15,
    color: colors.text.primary,
  },
  inputError: {
    borderColor: colors.status.error,
  },
  errorText: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.status.error,
    marginBottom: spacing.xs,
  },
  cta: { marginBottom: spacing.xl },
  savedCard: { gap: spacing.md, marginBottom: spacing.xl },
  savedRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  savedIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    backgroundColor: colors.status.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedCopy: { flex: 1 },
  savedTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.brand.navy,
  },
  savedBody: {
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.text.secondary,
    marginTop: 4,
  },
  savedCta: { marginTop: spacing.xs },
});
