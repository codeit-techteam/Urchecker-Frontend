import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { NumericKeypad } from '@/components/forms/NumericKeypad';
import { OtpInput } from '@/components/forms/OtpInput';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { useRequestStore } from '@/store';
import { APP_CONFIG } from '@/constants/config';
import { useOtpTimer } from '@/hooks/useOtpTimer';
import { formatPhoneDisplay } from '@/utils/format';
import { colors, fontFamilies, radius, spacing } from '@/theme';

function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function RequestVerifyOtpScreen() {
  const router = useRouter();
  const draft = useRequestStore((s) => s.draft);
  const verifyAndSubmit = useRequestStore((s) => s.verifyAndSubmit);
  const resendDraftOtp = useRequestStore((s) => s.resendDraftOtp);
  const isVerifying = useRequestStore((s) => s.isVerifying);
  const lastError = useRequestStore((s) => s.lastError);
  const clearError = useRequestStore((s) => s.clearError);
  const [otp, setOtp] = useState('');
  const { seconds, canResend, reset } = useOtpTimer();

  const contextLabel = useMemo(() => {
    if (!draft) return 'REQUEST';
    const area = draft.area || draft.city;
    return `REQUEST · ${draft.fullName.toUpperCase()} · ${area.toUpperCase()}`;
  }, [draft]);

  const updateOtp = (value: string) => {
    setOtp(value.slice(0, APP_CONFIG.otpLength));
    if (lastError) clearError();
  };

  const onDigit = (digit: string) => {
    if (otp.length >= APP_CONFIG.otpLength) return;
    updateOtp(otp + digit);
  };

  const onBackspace = () => {
    updateOtp(otp.slice(0, -1));
  };

  const onResend = async () => {
    const ok = await resendDraftOtp();
    if (ok) reset();
  };

  const onVerify = async () => {
    const request = await verifyAndSubmit(otp);
    if (!request) return;
    router.replace({
      pathname: '/requests/confirmation',
      params: { id: request.id },
    });
  };

  return (
    <BlueScreen scroll={false} contentStyle={styles.content} edges={['top']}>
      <View style={styles.top}>
        <UrCheckerLogo />
        <View style={styles.pill}>
          <Text style={styles.pillText}>{contextLabel}</Text>
        </View>

        <MrCheckerMessage
          message={`QUICK CHECK! ENTER THE 6-DIGIT CODE I SENT TO ${formatPhoneDisplay(
            draft?.mobile || '',
          ).toUpperCase()}.`}
          expression="thinking"
          characterSize={88}
          style={styles.mascot}
        />

        <OtpInput
          value={otp}
          onChange={updateOtp}
          error={Boolean(lastError)}
          readOnly
        />

        <View style={styles.metaRow}>
          {canResend ? (
            <Pressable onPress={onResend}>
              <Text style={styles.link}>Resend code</Text>
            </Pressable>
          ) : (
            <Text style={styles.timer}>Resend code in {formatCountdown(seconds)}</Text>
          )}
          <Pressable onPress={() => router.back()}>
            <Text style={styles.link}>Edit number</Text>
          </Pressable>
        </View>

        {lastError ? <Text style={styles.error}>{lastError}</Text> : null}
        <Text style={styles.demoNote}>Demo verification only — no SMS is sent.</Text>

        <PrimaryButton
          title="VERIFY AND SEND →"
          onPress={onVerify}
          loading={isVerifying}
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
