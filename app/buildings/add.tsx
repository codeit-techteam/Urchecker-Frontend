import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Check,
  Compass,
  Hammer,
  Home,
  KeyRound,
  PencilRuler,
} from 'lucide-react-native';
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

const STAGES: { key: BuildingStage; Icon: typeof Compass; fullWidth?: boolean }[] = [
  { key: 'plot', Icon: Compass },
  { key: 'planning', Icon: PencilRuler },
  { key: 'construction', Icon: Hammer },
  { key: 'buying', Icon: KeyRound },
  { key: 'built', Icon: Home, fullWidth: true },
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
  const [saving, setSaving] = useState(false);

  const onSave = () => {
    if (city.trim().length < 2) {
      Alert.alert('City required', 'Enter the city for this building.');
      return;
    }
    if (pinCode && !/^\d{6}$/.test(pinCode)) {
      Alert.alert('Pincode', 'Enter a valid 6-digit pincode or leave it blank.');
      return;
    }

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
    Alert.alert('Building added', 'You can mark it On Home from My Buildings.', [
      { text: 'OK', onPress: () => router.replace('/buildings') },
    ]);
  };

  return (
    <BlueScreen>
      <BlueStackHeader title="Add a building" />

      <View style={styles.intro}>
        <MrCheckerCharacter expression="thinking" size={64} framed />
        <SpeechBubble
          text="Same questions as onboarding — tell me about this building."
          tail="left"
          style={styles.bubble}
        />
      </View>

      <Text style={styles.section}>Where is this building right now?</Text>
      <View style={styles.grid}>
        {STAGES.map(({ key, Icon, fullWidth }) => {
          const selected = stage === key;
          return (
            <WhiteCard
              key={key}
              onPress={() => setStage(key)}
              style={
                {
                  ...styles.stageCard,
                  ...(fullWidth ? styles.stageFull : {}),
                  ...(selected ? styles.stageSelected : {}),
                } as ViewStyle
              }
              padding={spacing.md}
            >
              {selected ? (
                <View style={styles.checkBadge}>
                  <Check color={colors.white} size={12} strokeWidth={3} />
                </View>
              ) : null}
              <Icon color={colors.brand.electric} size={20} />
              <Text style={styles.stageLabel}>{BUILDING_STAGE_LABELS[key]}</Text>
            </WhiteCard>
          );
        })}
      </View>

      <Text style={styles.section}>Building type</Text>
      <View style={styles.typeRow}>
        {TYPES.map((item) => {
          const selected = type === item;
          return (
            <Pressable
              key={item}
              onPress={() => setType(item)}
              style={[styles.typePill, selected && styles.typePillOn]}
            >
              <Text style={[styles.typeText, selected && styles.typeTextOn]}>
                {BUILDING_TYPE_LABELS[item]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <WhiteCard style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="City (e.g. Gurugram)"
          placeholderTextColor={colors.text.secondary}
          value={city}
          onChangeText={setCity}
        />
        <TextInput
          style={styles.input}
          placeholder="Area / sector (optional)"
          placeholderTextColor={colors.text.secondary}
          value={area}
          onChangeText={setArea}
        />
        <TextInput
          style={styles.input}
          placeholder="Address (optional)"
          placeholderTextColor={colors.text.secondary}
          value={address}
          onChangeText={setAddress}
        />
        <TextInput
          style={styles.input}
          placeholder="Pincode (optional)"
          placeholderTextColor={colors.text.secondary}
          value={pinCode}
          onChangeText={(v) => setPinCode(v.replace(/\D/g, '').slice(0, 6))}
          keyboardType="number-pad"
          maxLength={6}
        />
      </WhiteCard>

      <PrimaryButton
        title="Save building →"
        onPress={onSave}
        loading={saving}
        style={styles.cta}
      />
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
  bubble: { flex: 1, marginBottom: spacing.md },
  section: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.white,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  stageCard: {
    width: '48%',
    minHeight: 88,
    position: 'relative',
  },
  stageSelected: {
    borderWidth: 2,
    borderColor: colors.brand.yellow,
  },
  stageFull: { width: '100%' },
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
  },
  stageLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.brand.navy,
    textTransform: 'uppercase',
    marginTop: spacing.sm,
    lineHeight: 13,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  typePill: {
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  typePillOn: {
    backgroundColor: colors.white,
  },
  typeText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    color: colors.white,
  },
  typeTextOn: {
    color: colors.brand.electric,
  },
  form: { gap: spacing.sm, marginBottom: spacing.lg },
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
  cta: { marginBottom: spacing.xl },
});
