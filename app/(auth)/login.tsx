import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { AppIcon } from '@/components/icons';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { SpeechBubble } from '@/components/speech-bubbles/SpeechBubble';
import { useAuthStore } from '@/store';
import { SecondaryButton } from '@/components/buttons/SecondaryButton';
import { useTranslation } from '@/i18n/useTranslation';
import { indianMobileSchema } from '@/utils/validation';
import { colors, fontFamilies, radius, spacing } from '@/theme';

const COUNTRY_CODES = ['+91', '+971', '+1', '+44'] as const;

export default function AuthLoginScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const sendOtp = useAuthStore((s) => s.sendOtp);
  const isLoading = useAuthStore((s) => s.isLoading);
  const hasOnboarded = useAuthStore((s) => s.hasOnboarded);
  const authError = useAuthStore((s) => s.error);
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState<(typeof COUNTRY_CODES)[number]>('+91');
  const [touched, setTouched] = useState(false);

  const validation = indianMobileSchema.safeParse(phone);
  const isValid = validation.success;
  const inlineError =
    touched && phone.length > 0 && !isValid
      ? validation.error.issues[0]?.message ?? 'Invalid number'
      : null;

  const onSendCode = async () => {
    setTouched(true);
    const parsed = indianMobileSchema.safeParse(phone);
    if (!parsed.success) return;
    try {
      await sendOtp(parsed.data, countryCode);
      router.push({
        pathname: '/(auth)/otp',
        params: { phone: parsed.data, countryCode },
      });
    } catch {
      Alert.alert('Could not send code', 'Try again in a moment.');
    }
  };

  const onCountryPress = () => {
    Alert.alert(
      'Country code',
      'Select a country code',
      COUNTRY_CODES.map((code) => ({
        text: code,
        onPress: () => setCountryCode(code),
      })),
    );
  };

  return (
    <BlueScreen contentStyle={styles.content}>
      <UrCheckerLogo style={styles.logo} />

      <WhiteCard bordered style={styles.calloutCard}>
        <View style={styles.calloutRow}>
          <MrCheckerCharacter expression="greeting" size={72} framed />
          <SpeechBubble
            text={t.profile.speechSignIn}
            tail="none"
            style={styles.calloutBubble}
          />
        </View>
      </WhiteCard>

      <WhiteCard style={styles.signInCard}>
        <Text style={styles.signInTitle}>{t.profile.signInTitle}</Text>
        <View style={styles.phoneRow}>
          <Pressable style={styles.prefix} onPress={onCountryPress} accessibilityRole="button">
            <Text style={styles.prefixText}>{countryCode}</Text>
          </Pressable>
          <TextInput
            style={[styles.phoneInput, inlineError ? styles.phoneInputError : null]}
            keyboardType="phone-pad"
            placeholder={t.profile.mobilePlaceholder}
            placeholderTextColor={colors.text.secondary}
            value={phone}
            onChangeText={(v) => {
              setPhone(v.replace(/\D/g, '').slice(0, 10));
              setTouched(true);
            }}
            maxLength={10}
          />
        </View>
        {inlineError ? <Text style={styles.inlineError}>{inlineError}</Text> : null}
        {authError ? <Text style={styles.inlineError}>{authError}</Text> : null}
        <PrimaryButton
          title={t.profile.sendCode}
          variant="blue"
          onPress={() => void onSendCode()}
          loading={isLoading}
          disabled={!isValid}
          style={styles.sendBtn}
        />
        <Text style={styles.smsNote}>{t.profile.smsNote}</Text>
        <Text style={styles.demoHint}>
          Development mock sign-in only — no SMS is sent. Live authentication is not configured yet.
        </Text>
      </WhiteCard>

      <SecondaryButton
        title="Continue as guest"
        onPress={() =>
          router.replace(hasOnboarded ? '/(tabs)/home' : '/(onboarding)/why-checks')
        }
        style={styles.guestBtn}
      />

      <View style={styles.benefits}>
        {[t.profile.benefit1, t.profile.benefit2, t.profile.benefit3].map((line) => (
          <View key={line} style={styles.benefitRow}>
            <View style={styles.benefitCheck}>
              <AppIcon name="check" size={14} color={colors.brand.electric} strokeWidth={2.6} />
            </View>
            <Text style={styles.benefitText}>{line}</Text>
          </View>
        ))}
      </View>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
  },
  logo: { marginBottom: spacing.lg },
  calloutCard: { marginBottom: spacing.lg, padding: spacing.md },
  calloutRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  calloutBubble: { flex: 1 },
  signInCard: { marginBottom: spacing.lg },
  signInTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.brand.electric,
    marginBottom: spacing.md,
  },
  phoneRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  prefix: {
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    minHeight: 48,
  },
  prefixText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 14,
    color: colors.text.primary,
  },
  phoneInput: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontFamily: fontFamilies.regular,
    fontSize: 16,
    color: colors.text.primary,
    minHeight: 48,
  },
  phoneInputError: { borderColor: colors.status.error },
  inlineError: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.status.error,
    marginBottom: spacing.sm,
  },
  sendBtn: { marginBottom: spacing.sm },
  smsNote: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  demoHint: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.text.muted,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  guestBtn: {
    marginBottom: spacing.lg,
  },
  benefits: { gap: spacing.sm, marginBottom: spacing.xl },
  benefitRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  benefitCheck: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitCheckMark: {
    fontFamily: fontFamilies.bold,
    color: colors.brand.electric,
    fontSize: 12,
  },
  benefitText: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.white,
    flex: 1,
  },
});
