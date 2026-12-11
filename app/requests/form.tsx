import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronDown, Mail, MapPin, User } from 'lucide-react-native';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { useAuthStore, useRequestStore } from '@/store';
import { APP_CONFIG } from '@/constants/config';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import { CHECK_OPTIONS, REQUEST_CITIES, extractAreaFromAddress } from '@/utils/requestUi';
import { requestFormSchema, type RequestFormValues } from '@/utils/validation';

const TIME_OPTIONS = [
  { value: 'morning' as const, label: 'Morning' },
  { value: 'afternoon' as const, label: 'Afternoon' },
  { value: 'evening' as const, label: 'Evening' },
];

export default function RequestFormScreen() {
  const router = useRouter();
  const { flow: flowParam } = useLocalSearchParams<{ flow?: string }>();
  const draft = useRequestStore((s) => s.draft);
  const setDraft = useRequestStore((s) => s.setDraft);
  const sendDraftOtp = useRequestStore((s) => s.sendDraftOtp);
  const isSubmitting = useRequestStore((s) => s.isSubmitting);
  const user = useAuthStore((s) => s.user);
  const [checkPickerOpen, setCheckPickerOpen] = useState(false);

  const defaultCheck = useMemo(() => {
    if (flowParam === 'verify_report' || draft?.checkType === 'verify_report') {
      return CHECK_OPTIONS.find((c) => c.checkType === 'verify_report')!;
    }
    if (flowParam === 'explain_report' || draft?.checkType === 'explain_report') {
      return CHECK_OPTIONS.find((c) => c.checkType === 'explain_report')!;
    }
    if (draft?.checkType) {
      return CHECK_OPTIONS.find((c) => c.checkType === draft.checkType) ?? CHECK_OPTIONS[0];
    }
    return CHECK_OPTIONS[0];
  }, [flowParam, draft?.checkType]);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RequestFormValues>({
    resolver: zodResolver(requestFormSchema),
    defaultValues: {
      fullName: draft?.fullName || user?.name || '',
      mobile: draft?.mobile || user?.phone || '',
      email: draft?.email || user?.email || '',
      city: draft?.city || '',
      address: draft?.address || '',
      pinCode: draft?.pinCode || '',
      checkType: draft?.checkType || defaultCheck.checkType,
      preferredTime: draft?.preferredTime || 'morning',
    },
  });

  const selectedCheckType = watch('checkType');
  const selectedCheck =
    CHECK_OPTIONS.find((c) => c.checkType === selectedCheckType) ?? defaultCheck;

  const onSubmit = async (values: RequestFormValues) => {
    const check =
      CHECK_OPTIONS.find((c) => c.checkType === values.checkType) ?? defaultCheck;
    const flow: 'get_it_done' | 'verify_report' | 'explain_report' =
      values.checkType === 'verify_report' || flowParam === 'verify_report'
        ? 'verify_report'
        : values.checkType === 'explain_report' || flowParam === 'explain_report'
          ? 'explain_report'
          : 'get_it_done';

    setDraft({
      fullName: values.fullName,
      mobile: values.mobile.replace(/\D/g, '').slice(-10),
      email: values.email,
      city: values.city,
      area: extractAreaFromAddress(values.address, values.city),
      address: values.address,
      pinCode: values.pinCode,
      checkType: check.checkType,
      checkTitle: check.checkTitle,
      preferredTime: values.preferredTime,
      flow,
      propertyType: 'Home',
    });

    const sent = await sendDraftOtp();
    if (sent) {
      router.push('/requests/verify-otp');
    }
  };

  const sectionTitle =
    flowParam === 'verify_report'
      ? 'VERIFY MY REPORT'
      : flowParam === 'explain_report'
        ? 'EXPLAIN MY REPORT'
        : 'GET IT DONE FOR ME';

  return (
    <BlueScreen contentStyle={styles.content}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <UrCheckerLogo style={styles.logo} />
        <Text style={styles.eyebrow}>{sectionTitle}</Text>

        <MrCheckerMessage
          message="TELL ME WHERE YOUR SITE IS."
          expression="pointing"
          characterSize={92}
          style={styles.mascot}
        />

        <WhiteCard bordered style={styles.card}>
          <Text style={styles.cardHeading}>ABOUT YOU</Text>
          <Controller
            control={control}
            name="fullName"
            render={({ field: { value, onChange, onBlur } }) => (
              <View style={styles.fieldWrap}>
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder="Full name"
                  placeholderTextColor={colors.text.secondary}
                  style={styles.input}
                  autoCapitalize="words"
                />
                <User color={colors.brand.electric} size={20} />
              </View>
            )}
          />
          {errors.fullName ? <Text style={styles.error}>{errors.fullName.message}</Text> : null}

          <View style={styles.row}>
            <View style={styles.flex}>
              <Controller
                control={control}
                name="mobile"
                render={({ field: { value, onChange, onBlur } }) => (
                  <TextInput
                    value={value}
                    onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, 10))}
                    onBlur={onBlur}
                    keyboardType="phone-pad"
                    placeholder="10-digit mobile"
                    placeholderTextColor={colors.text.secondary}
                    style={styles.inputRow}
                  />
                )}
              />
            </View>
            <View style={styles.flex}>
              <Controller
                control={control}
                name="email"
                render={({ field: { value, onChange, onBlur } }) => (
                  <View style={styles.fieldWrapCompact}>
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      placeholder="Email address"
                      placeholderTextColor={colors.text.secondary}
                      style={[styles.inputRow, styles.inputNoBorder]}
                    />
                    <Mail color={colors.brand.electric} size={18} />
                  </View>
                )}
              />
            </View>
          </View>
          {errors.mobile || errors.email ? (
            <Text style={styles.error}>
              {errors.mobile?.message || errors.email?.message}
            </Text>
          ) : null}
        </WhiteCard>

        <WhiteCard bordered style={styles.card}>
          <Text style={styles.cardHeading}>YOUR SITE</Text>
          <Controller
            control={control}
            name="city"
            render={({ field: { value, onChange } }) => (
              <View style={styles.pillRow}>
                {REQUEST_CITIES.map((city) => {
                  const active = value === city;
                  return (
                    <Pressable
                      key={city}
                      onPress={() => onChange(city)}
                      style={[styles.pill, active && styles.pillActive]}
                    >
                      <Text style={[styles.pillText, active && styles.pillTextActive]}>
                        {city}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />
          <View style={styles.row}>
            <View style={[styles.flex, styles.fieldWrap]}>
              <Controller
                control={control}
                name="address"
                render={({ field: { value, onChange, onBlur } }) => (
                  <>
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      placeholder="Site address"
                      placeholderTextColor={colors.text.secondary}
                      style={[styles.inputRow, styles.inputNoBorder, styles.flex]}
                    />
                    <MapPin color={colors.brand.electric} size={20} />
                  </>
                )}
              />
            </View>
            <Controller
              control={control}
              name="pinCode"
              render={({ field: { value, onChange, onBlur } }) => (
                <TextInput
                  value={value}
                  onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, 6))}
                  onBlur={onBlur}
                  keyboardType="number-pad"
                  placeholder="PIN"
                  maxLength={6}
                  placeholderTextColor={colors.text.secondary}
                  style={styles.pinInput}
                />
              )}
            />
          </View>
          {errors.address || errors.pinCode || errors.city ? (
            <Text style={styles.error}>
              {errors.address?.message || errors.pinCode?.message || errors.city?.message}
            </Text>
          ) : null}
        </WhiteCard>

        <WhiteCard bordered style={styles.card}>
          <Text style={styles.cardHeading}>YOUR CHECK</Text>
          <Pressable
            onPress={() => setCheckPickerOpen((open) => !open)}
            style={styles.selectRow}
          >
            <Text style={styles.selectText}>{selectedCheck.label}</Text>
            <ChevronDown color={colors.brand.navy} size={20} />
          </Pressable>
          {checkPickerOpen ? (
            <View style={styles.checkList}>
              {CHECK_OPTIONS.map((option) => (
                <Pressable
                  key={option.checkType}
                  onPress={() => {
                    setValue('checkType', option.checkType, { shouldValidate: true });
                    setCheckPickerOpen(false);
                  }}
                  style={[
                    styles.checkOption,
                    selectedCheckType === option.checkType && styles.checkOptionActive,
                  ]}
                >
                  <Text style={styles.checkOptionText}>{option.label}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          {errors.checkType ? (
            <Text style={styles.error}>{errors.checkType.message}</Text>
          ) : null}

          <Controller
            control={control}
            name="preferredTime"
            render={({ field: { value, onChange } }) => (
              <View style={[styles.pillRow, styles.timeRow]}>
                {TIME_OPTIONS.map((slot) => {
                  const active = value === slot.value;
                  return (
                    <Pressable
                      key={slot.value}
                      onPress={() => onChange(slot.value)}
                      style={[styles.pill, styles.timePill, active && styles.pillActive]}
                    >
                      <Text style={[styles.pillText, active && styles.pillTextActive]}>
                        {slot.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />
        </WhiteCard>

        <Text style={styles.footerNote}>
          No payment now. Formal quote by email in {APP_CONFIG.quoteSlaHours} hrs.
        </Text>
        <PrimaryButton
          title="SEND TO MR. CHECKER →"
          onPress={handleSubmit(onSubmit)}
          loading={isSubmitting}
          style={styles.cta}
        />
      </KeyboardAvoidingView>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
  logo: {
    marginBottom: spacing.xs,
  },
  eyebrow: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.text.onBlueMuted,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  mascot: {
    marginBottom: spacing.sm,
  },
  card: {
    gap: spacing.sm,
  },
  cardHeading: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.brand.electric,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  fieldWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    gap: spacing.sm,
  },
  fieldWrapCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    minHeight: 48,
    gap: spacing.xs,
  },
  input: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 15,
    color: colors.brand.navy,
    paddingVertical: spacing.sm,
  },
  inputRow: {
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.brand.navy,
  },
  inputNoBorder: {
    borderWidth: 0,
    paddingHorizontal: 0,
    minHeight: 44,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  pinInput: {
    width: 92,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    minHeight: 48,
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.brand.navy,
    textAlign: 'center',
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  pill: {
    borderWidth: 1.5,
    borderColor: colors.brand.electric,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
  },
  pillActive: {
    backgroundColor: colors.brand.electric,
    borderColor: colors.brand.electric,
  },
  pillText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    color: colors.brand.electric,
    textTransform: 'uppercase',
  },
  pillTextActive: {
    color: colors.white,
  },
  timeRow: {
    marginTop: spacing.xs,
  },
  timePill: {
    flex: 1,
    alignItems: 'center',
  },
  selectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 48,
  },
  selectText: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.brand.navy,
    paddingRight: spacing.sm,
  },
  checkList: {
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  checkOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  checkOptionActive: {
    backgroundColor: colors.brand.light,
  },
  checkOptionText: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.brand.navy,
  },
  footerNote: {
    textAlign: 'center',
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.text.onBlueMuted,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  cta: {
    marginBottom: spacing.lg,
  },
  error: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.brand.yellow,
  },
});
