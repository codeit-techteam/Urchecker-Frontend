import React, { useEffect, useMemo, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { AppIcon } from '@/components/icons';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { OtpInput } from '@/components/forms/OtpInput';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { useRequestStore } from '@/store';
import { APP_CONFIG } from '@/constants/config';
import { useOtpTimer } from '@/hooks/useOtpTimer';
import { formatPhoneDisplay } from '@/utils/format';
import { goBackOrReplace } from '@/utils/navigation';
import { colors, fontFamilies, radius, spacing } from '@/theme';

const LOST_DRAFT_ERROR = 'Your request details were lost. Please fill the form again.';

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
  const [hydrated, setHydrated] = useState(() => useRequestStore.persist.hasHydrated());
  const { seconds, canResend, reset } = useOtpTimer();

  useEffect(() => {
    const unsub = useRequestStore.persist.onFinishHydration(() => setHydrated(true));
    if (useRequestStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);

  const contextLabel = useMemo(() => {
    if (!draft) return 'Request';
    const area = draft.area || draft.city;
    return `Request · ${draft.fullName} · ${area}`;
  }, [draft]);

  const formHref = draft?.flow
    ? ({ pathname: '/requests/form', params: { flow: draft.flow } } as const)
    : '/requests/form';

  const goBackToForm = () => {
    Keyboard.dismiss();
    goBackOrReplace(router, formHref);
  };

  const updateOtp = (value: string) => {
    setOtp(value.slice(0, APP_CONFIG.otpLength));
    if (lastError) clearError();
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

  const missingDraft = hydrated && !draft;
  const showLostDraft = missingDraft || lastError === LOST_DRAFT_ERROR;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <BlueScreen scroll={false} contentStyle={styles.content} edges={['top', 'bottom']}>
        <View style={styles.top}>
          <View style={styles.headerRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={goBackToForm}
              hitSlop={12}
              style={styles.backBtn}
            >
              <AppIcon name="chevronLeft" size={22} color={colors.white} strokeWidth={2.5} />
            </Pressable>
            <UrCheckerLogo />
          </View>

          <View style={styles.pill}>
            <Text style={styles.pillText}>{contextLabel}</Text>
          </View>

          <MrCheckerMessage
            message={`Quick check! Enter the 6-digit code I sent to ${formatPhoneDisplay(
              draft?.mobile || '',
            )}.`}
            expression="greeting"
            characterSize={88}
            style={styles.mascot}
          />

          <OtpInput
            value={otp}
            onChange={updateOtp}
            error={Boolean(lastError) || missingDraft}
          />

          <View style={styles.metaRow}>
            {canResend ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => void onResend()}
                disabled={missingDraft}
              >
                <Text style={styles.link}>Resend code</Text>
              </Pressable>
            ) : (
              <Text style={styles.timer}>Resend code in {formatCountdown(seconds)}</Text>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Edit number"
              onPress={goBackToForm}
            >
              <Text style={styles.link}>Edit number</Text>
            </Pressable>
          </View>

          {showLostDraft ? (
            <Text style={styles.error}>{LOST_DRAFT_ERROR}</Text>
          ) : lastError ? (
            <Text style={styles.error}>{lastError}</Text>
          ) : null}
          <Text style={styles.demoNote}>Demo verification only — no SMS is sent.</Text>

          {showLostDraft ? (
            <PrimaryButton
              title="Fill the form again →"
              onPress={goBackToForm}
              style={styles.cta}
            />
          ) : (
            <PrimaryButton
              title="Verify and send →"
              onPress={() => void onVerify()}
              loading={isVerifying}
              disabled={otp.length < APP_CONFIG.otpLength}
              style={styles.cta}
            />
          )}
        </View>
      </BlueScreen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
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
