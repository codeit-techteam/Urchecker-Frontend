import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BlueScreen } from '@/components/common/BlueScreen';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { SecondaryButton } from '@/components/buttons/SecondaryButton';
import { useAuthStore } from '@/store';
import { profileSetupSchema } from '@/utils/validation';
import { formatPhoneDisplay } from '@/utils/format';
import { goBackOrReplace } from '@/utils/navigation';
import { colors, fontFamilies, radius, spacing } from '@/theme';

export default function EditProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const saveProfile = useAuthStore((s) => s.saveProfile);
  const isLoading = useAuthStore((s) => s.isLoading);

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  if (!user) {
    return (
      <BlueScreen>
        <BlueStackHeader title="Edit profile" fallbackHref="/(tabs)/profile" />
        <WhiteCard>
          <Text style={styles.empty}>Sign in to edit your profile.</Text>
        </WhiteCard>
      </BlueScreen>
    );
  }

  const onSave = async () => {
    const parsed = profileSetupSchema.safeParse({ name, email });
    if (!parsed.success) {
      const next: { name?: string; email?: string } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === 'name' || key === 'email') next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    const ok = await saveProfile({
      name: parsed.data.name,
      email: parsed.data.email || undefined,
    });
    if (!ok) {
      Alert.alert('Could not save', 'Please try again.');
      return;
    }
    Alert.alert('Saved', 'Your profile was updated.', [
      { text: 'OK', onPress: () => goBackOrReplace(router, '/(tabs)/profile') },
    ]);
  };

  return (
    <BlueScreen>
      <BlueStackHeader title="Edit profile" fallbackHref="/(tabs)/profile" />
      <WhiteCard style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.avatarInitials ?? 'UC'}</Text>
        </View>

        <Text style={styles.label}>Full name</Text>
        <TextInput
          style={[styles.input, errors.name ? styles.inputError : null]}
          value={name}
          onChangeText={(v) => {
            setName(v);
            setErrors((e) => ({ ...e, name: undefined }));
          }}
          placeholder="Your name"
          placeholderTextColor={colors.text.secondary}
          autoCapitalize="words"
        />
        {errors.name ? <Text style={styles.error}>{errors.name}</Text> : null}

        <Text style={styles.label}>Email (optional)</Text>
        <TextInput
          style={[styles.input, errors.email ? styles.inputError : null]}
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            setErrors((e) => ({ ...e, email: undefined }));
          }}
          placeholder="you@example.com"
          placeholderTextColor={colors.text.secondary}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {errors.email ? <Text style={styles.error}>{errors.email}</Text> : null}

        <Text style={styles.label}>Mobile number</Text>
        <View style={styles.locked}>
          <Text style={styles.lockedText}>
            {formatPhoneDisplay(user.phone, user.countryCode)}
          </Text>
        </View>
        <Text style={styles.hint}>
          Mobile number changes require OTP verification from Settings.
        </Text>

        <PrimaryButton
          title="Save changes"
          variant="blue"
          onPress={() => void onSave()}
          loading={isLoading}
          style={styles.save}
        />
        <SecondaryButton title="Cancel" onPress={() => goBackOrReplace(router, '/(tabs)/profile')} />
      </WhiteCard>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
  avatar: {
    alignSelf: 'center',
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  avatarText: {
    fontFamily: fontFamilies.bold,
    fontSize: 24,
    color: colors.white,
  },
  label: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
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
  inputError: { borderColor: colors.status.error },
  error: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.status.error,
    marginTop: 4,
  },
  locked: {
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    justifyContent: 'center',
    backgroundColor: colors.brand.light,
  },
  lockedText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 15,
    color: colors.brand.navy,
  },
  hint: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: spacing.sm,
  },
  save: { marginTop: spacing.xl, marginBottom: spacing.sm },
  empty: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});
