import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { NumericKeypad } from '@/components/forms/NumericKeypad';
import { OtpInput } from '@/components/forms/OtpInput';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { useAuthStore } from '@/store';
import { APP_CONFIG } from '@/constants/config';
import { useOtpTimer } from '@/hooks/useOtpTimer';
import { useTranslation } from '@/i18n/useTranslation';
import { formatPhoneDisplay } from '@/utils/format';
import { colors, fontFamilies, radius, spacing } from '@/theme';

function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function AuthOtpScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ phone?: string; countryCode?: string; purpose?: string }>();
  const pendingPhone = useAuthStore((s) => s.pendingPhone);
  const pendingCountryCode = useAuthStore((s) => s.pendingCountryCode);
  const otpPurpose = useAuthStore((s) => s.otpPurpose);
  const verifyOtp = useAuthStore((s) => s.verifyOtp);
  const verifyPhoneChange = useAuthStore((s) => s.verifyPhoneChange);
  const sendOtp = useAuthStore((s) => s.sendOtp);
  const startPhoneChange = useAuthStore((s) => s.startPhoneChange);
  const isLoading = useAuthStore((s) => s.isLoading);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  const phone = pendingPhone || params.phone || '';
  const countryCode = pendingCountryCode || params.countryCode || '+91';
  const purpose =
    params.purpose === 'change_phone' || otpPurpose === 'change_phone'
      ? 'change_phone'
      : 'login';

  const [otp, setOtp] = useState('');
  const { seconds, canResend, reset } = useOtpTimer();

  const updateOtp = (value: string) => {
    setOtp(value.slice(0, APP_CONFIG.otpLength));
    if (error) clearError();
  };

  const onDigit = (digit: string) => {
    if (otp.length >= APP_CONFIG.otpLength) return;
    updateOtp(otp + digit);
  };

  const onBackspace = () => updateOtp(otp.slice(0, -1));

  const onResend = async () => {
    if (!phone) return;
    try {
      if (purpose === 'change_phone') {
        await startPhoneChange(phone, countryCode);
      } else {
        await sendOtp(phone, countryCode);
      }
      reset();
    } catch {
      // error surfaced via store
    }
  };

  const onVerify = async () => {
    const ok =
      purpose === 'change_phone' ? await verifyPhoneChange(otp) : await verifyOtp(otp);
    if (!ok) return;
    if (purpose === 'change_phone') {
      router.replace('/settings');
      return;
    }
    router.replace('/(tabs)/profile');
  };

  return (
    <BlueScreen scroll={false} contentStyle={styles.content} edges={['top']}>
      <View style={styles.top}>
        <UrCheckerLogo />
        <View style={styles.pill}>
          <Text style={styles.pillText}>{t.auth.otpTitle.toUpperCase()}</Text>
        </View>

        <MrCheckerMessage
          message={`${t.auth.enterCode.toUpperCase()} ${formatPhoneDisplay(
            phone,
            countryCode,
          ).toUpperCase()}.`}
          expression="thinking"
          characterSize={88}
          style={styles.mascot}
        />

        <OtpInput value={otp} onChange={updateOtp} error={Boolean(error)} readOnly />

        <View style={styles.metaRow}>
          {canResend ? (
            <Pressable onPress={() => void onResend()}>
              <Text style={styles.link}>{t.auth.resend}</Text>
            </Pressable>
          ) : (
            <Text style={styles.timer}>
              {t.auth.resendIn} {formatCountdown(seconds)}
            </Text>
          )}
          <Pressable onPress={() => router.back()}>
            <Text style={styles.link}>{t.auth.editNumber}</Text>
          </Pressable>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Text style={styles.demoNote}>{t.auth.demoNote}</Text>

        <PrimaryButton
          title={t.auth.verify}
          onPress={() => void onVerify()}
          loading={isLoading}
          disabled={otp.length < APP_CONFIG.otpLength}
          style={styles.cta}
        />
      </View>

      <NumericKeypad onDigit={onDigit} onBackspace={onBackspace} />
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  top: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  pill: {
    alignSelf: 'flex-start',
    borderWidth: 1.5,
    borderColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  pillText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.white,
    letterSpacing: 0.4,
  },
  mascot: {
    marginBottom: spacing.xl,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  timer: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.text.onBlueMuted,
  },
  link: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    color: colors.white,
    textDecorationLine: 'underline',
  },
  error: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.brand.yellow,
    marginBottom: spacing.xs,
  },
  demoNote: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.text.onBlueMuted,
    marginBottom: spacing.md,
  },
  cta: {
    marginBottom: spacing.md,
  },
});
