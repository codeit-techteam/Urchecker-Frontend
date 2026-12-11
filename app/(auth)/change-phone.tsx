import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BlueScreen } from '@/components/common/BlueScreen';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { useAuthStore } from '@/store';
import { indianMobileSchema } from '@/utils/validation';
import { colors, fontFamilies, radius, spacing } from '@/theme';

export default function ChangePhoneScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const startPhoneChange = useAuthStore((s) => s.startPhoneChange);
  const isLoading = useAuthStore((s) => s.isLoading);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);

  const parsed = indianMobileSchema.safeParse(phone);
  const isValid = parsed.success;
  const sameAsCurrent = phone === user?.phone;

  const onContinue = async () => {
    const result = indianMobileSchema.safeParse(phone);
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? 'Invalid number');
      return;
    }
    if (result.data === user?.phone) {
      setError('Enter a different mobile number.');
      return;
    }
    try {
      await startPhoneChange(result.data, user?.countryCode ?? '+91');
      router.push({
        pathname: '/(auth)/otp',
        params: {
          phone: result.data,
          countryCode: user?.countryCode ?? '+91',
          purpose: 'change_phone',
        },
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send code');
    }
  };

  return (
    <BlueScreen>
      <BlueStackHeader title="Change mobile" />
      <WhiteCard style={styles.card}>
        <Text style={styles.label}>Current number</Text>
        <Text style={styles.current}>
          {user?.countryCode ?? '+91'} {user?.phone ?? '—'}
        </Text>

        <Text style={[styles.label, styles.newLabel]}>New mobile number</Text>
        <View style={styles.phoneRow}>
          <View style={styles.prefix}>
            <Text style={styles.prefixText}>{user?.countryCode ?? '+91'}</Text>
          </View>
          <TextInput
            style={styles.input}
            keyboardType="phone-pad"
            placeholder="10-digit mobile"
            placeholderTextColor={colors.text.secondary}
            value={phone}
            maxLength={10}
            onChangeText={(v) => {
              setPhone(v.replace(/\D/g, '').slice(0, 10));
              setError(null);
            }}
          />
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Text style={styles.hint}>We will verify the new number with a 6-digit OTP.</Text>

        <PrimaryButton
          title="Send code →"
          variant="blue"
          onPress={() => void onContinue()}
          loading={isLoading}
          disabled={!isValid || sameAsCurrent}
          style={styles.cta}
        />
      </WhiteCard>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: spacing.sm },
  label: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.text.secondary,
    textTransform: 'uppercase',
  },
  current: {
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    color: colors.brand.navy,
    marginTop: spacing.xs,
  },
  newLabel: { marginTop: spacing.xl },
  phoneRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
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
  input: {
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
  error: {
    marginTop: spacing.sm,
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.status.error,
  },
  hint: {
    marginTop: spacing.md,
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.secondary,
  },
  cta: { marginTop: spacing.xl },
});
