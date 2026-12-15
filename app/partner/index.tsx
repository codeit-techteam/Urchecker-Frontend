import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';
import { AppIcon, type AppIconName } from '@/components/icons';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import type { PartnerCategory } from '@/types';
import { usePartnerStore } from '@/store';
import { indianMobileSchema } from '@/utils/validation';
import { useTranslation } from '@/i18n/useTranslation';
import { colors, fontFamilies, radius, spacing } from '@/theme';

const CATEGORIES: { id: PartnerCategory; label: string }[] = [
  { id: 'engineer', label: 'Engineer' },
  { id: 'firm', label: 'Firm' },
  { id: 'testing_agency', label: 'Testing agency' },
  { id: 'lab', label: 'Lab' },
];

const CITIES = ['Gurugram', 'Noida', 'Delhi', 'Mumbai', 'Bengaluru', 'Pune', 'Other'];

const partnerSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your name'),
  mobile: indianMobileSchema,
  city: z.string().trim().min(2, 'Choose your city'),
  category: z.enum(['engineer', 'firm', 'testing_agency', 'lab']),
  yearsExperience: z.number().int().min(0).max(50),
});

const BENEFITS: { icon: AppIconName; text: string }[] = [
  { icon: 'mapPin', text: 'Regular work in your area' },
  { icon: 'users', text: 'We bring the customers' },
  { icon: 'camera', text: 'Simple app: visit, click, upload' },
  { icon: 'partner', text: 'Verified UrChecker badge' },
];

const EXPERIENCE = [0, 3, 5, 8, 12, 15];

export default function PartnerScreen() {
  const { t } = useTranslation();
  const fullName = usePartnerStore((s) => s.fullName);
  const mobile = usePartnerStore((s) => s.mobile);
  const city = usePartnerStore((s) => s.city);
  const category = usePartnerStore((s) => s.category);
  const years = usePartnerStore((s) => s.yearsExperience);
  const isSubmitting = usePartnerStore((s) => s.isSubmitting);
  const error = usePartnerStore((s) => s.error);
  const setField = usePartnerStore((s) => s.setField);
  const setCategory = usePartnerStore((s) => s.setCategory);
  const setYears = usePartnerStore((s) => s.setYears);
  const submit = usePartnerStore((s) => s.submit);
  const clearError = usePartnerStore((s) => s.clearError);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [customCity, setCustomCity] = useState(false);

  const onPickCity = () => {
    Alert.alert(
      'City',
      'Select your primary city',
      CITIES.map((c) => ({
        text: c,
        onPress: () => {
          if (c === 'Other') {
            setCustomCity(true);
            setField('city', '');
            return;
          }
          setCustomCity(false);
          setField('city', c);
        },
      })),
    );
  };

  const onSubmit = async () => {
    clearError();
    const parsed = partnerSchema.safeParse({
      fullName,
      mobile,
      city,
      category,
      yearsExperience: years,
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        next[key] = issue.message;
      }
      setFieldErrors(next);
      Alert.alert('Check the form', parsed.error.issues[0]?.message ?? 'Invalid input');
      return;
    }
    setFieldErrors({});
    const application = await submit();
    if (!application) {
      Alert.alert('Could not submit', usePartnerStore.getState().error ?? 'Try again later.');
      return;
    }
    Alert.alert(t.partner.successTitle, t.partner.successBody);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <BlueStackHeader title={t.partner.title} fallbackHref="/(tabs)/profile" />

        <View style={styles.hero}>
          <MrCheckerCharacter expression="welcoming" size={88} framed />
          <SpeechBubble text={t.partner.speech} tail="left" style={styles.bubble} />
        </View>

        <View style={styles.benefits}>
          {BENEFITS.map(({ icon, text }) => (
            <WhiteCard key={text} style={styles.benefit}>
              <AppIcon name={icon} size={20} color={colors.brand.electric} />
              <Text style={styles.benefitText}>{text}</Text>
            </WhiteCard>
          ))}
        </View>

        <WhiteCard style={styles.form}>
          <TextInput
            style={[styles.input, fieldErrors.fullName ? styles.inputError : null]}
            value={fullName}
            onChangeText={(v) => setField('fullName', v)}
            placeholder="Full name"
            placeholderTextColor={colors.text.secondary}
            autoCapitalize="words"
          />
          {fieldErrors.fullName ? <Text style={styles.error}>{fieldErrors.fullName}</Text> : null}

          <View style={styles.row}>
            <TextInput
              style={[
                styles.input,
                styles.half,
                fieldErrors.mobile ? styles.inputError : null,
              ]}
              value={mobile}
              onChangeText={(v) => setField('mobile', v.replace(/\D/g, '').slice(0, 10))}
              keyboardType="phone-pad"
              placeholder="Mobile"
              placeholderTextColor={colors.text.secondary}
              maxLength={10}
            />
            <Pressable
              style={[styles.input, styles.half, styles.cityBtn]}
              onPress={onPickCity}
            >
              <Text style={styles.cityText}>{city || 'Select city'}</Text>
            </Pressable>
          </View>
          {fieldErrors.mobile ? <Text style={styles.error}>{fieldErrors.mobile}</Text> : null}
          {fieldErrors.city ? <Text style={styles.error}>{fieldErrors.city}</Text> : null}
          {customCity ? (
            <TextInput
              style={styles.input}
              value={city}
              onChangeText={(v) => setField('city', v)}
              placeholder="Enter city"
              placeholderTextColor={colors.text.secondary}
            />
          ) : null}

          <View style={styles.chips}>
            {CATEGORIES.map((c) => (
              <Pressable
                key={c.id}
                onPress={() => setCategory(c.id)}
                style={[styles.chip, category === c.id && styles.chipOn]}
              >
                <Text style={[styles.chipText, category === c.id && styles.chipTextOn]}>
                  {c.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.expRow}>
            <Text style={styles.expLabel}>Years of experience</Text>
            <View style={styles.expChips}>
              {EXPERIENCE.map((y) => (
                <Pressable
                  key={y}
                  onPress={() => setYears(y)}
                  style={[styles.expChip, years === y && styles.expChipOn]}
                >
                  <Text style={[styles.expChipText, years === y && styles.expChipTextOn]}>
                    {y} yrs
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </WhiteCard>

        <PrimaryButton
          title={t.partner.sendInterest}
          onPress={() => void onSubmit()}
          loading={isSubmitting}
          disabled={isSubmitting}
        />
        <Text style={styles.disclaimer}>
          Submitting interest does not approve or verify you as a Checker Partner.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.brand.electric },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: spacing['3xl'] },
  hero: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  bubble: { flex: 1, marginBottom: spacing.lg },
  benefits: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  benefit: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexGrow: 1,
  },
  benefitText: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.text.primary,
  },
  form: { marginBottom: spacing.lg, gap: spacing.md },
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
  inputError: { borderColor: colors.status.error },
  row: { flexDirection: 'row', gap: spacing.sm },
  half: { flex: 1 },
  cityBtn: { justifyContent: 'center' },
  cityText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 14,
    color: colors.brand.electric,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    borderWidth: 1.5,
    borderColor: colors.brand.electric,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  chipOn: { backgroundColor: colors.brand.electric },
  chipText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.brand.electric,
  },
  chipTextOn: { color: colors.white },
  expRow: { marginTop: spacing.sm },
  expLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  expChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  expChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.brand.light,
  },
  expChipOn: { backgroundColor: colors.brand.electric },
  expChipText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.brand.electric,
  },
  expChipTextOn: { color: colors.white },
  error: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.status.error,
  },
  disclaimer: {
    marginTop: spacing.md,
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.onBlueMuted,
    textAlign: 'center',
  },
});
