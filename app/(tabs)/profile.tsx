import React, { useMemo, useState } from 'react';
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
import { BUILDING_STAGE_SHORT, BUILDING_TYPE_LABELS } from '@/types/building';
import {
  useAuthStore,
  useBuildingStore,
  useRequestStore,
  useUniversityStore,
} from '@/store';
import { useTranslation } from '@/i18n/useTranslation';
import { confirmAction } from '@/utils/confirm';
import { indianMobileSchema } from '@/utils/validation';
import { buildingCardTitle, computeJourneyProgress } from '@/utils/profileJourney';
import { formatPhoneDisplay } from '@/utils/format';
import { colors, fontFamilies, radius, spacing } from '@/theme';

const COUNTRY_CODES = ['+91', '+971', '+1', '+44'] as const;

export default function ProfileTabScreen() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? <AuthenticatedProfile /> : <SignInProfile />;
}

function SignInProfile() {
  const router = useRouter();
  const { t } = useTranslation();
  const sendOtp = useAuthStore((s) => s.sendOtp);
  const isLoading = useAuthStore((s) => s.isLoading);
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
    <BlueScreen>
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
          <Pressable style={styles.prefix} onPress={onCountryPress}>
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
      <Text style={styles.guestNote}>{t.profile.guestNote}</Text>

      <WhiteCard style={styles.menuCard}>
        <MenuRow
          icon={<AppIcon name="homeType" size={20} color={colors.brand.electric} />}
          label={t.profile.menuBuildings}
          onPress={() => router.push('/buildings')}
        />
        <MenuRow
          icon={<AppIcon name="bell" size={20} color={colors.brand.electric} />}
          label={t.profile.menuSettings}
          onPress={() => router.push('/settings')}
        />
        <MenuRow
          icon={<AppIcon name="help" size={20} color={colors.brand.electric} />}
          label={t.profile.menuHelp}
          onPress={() => router.push('/support')}
          last
        />
      </WhiteCard>

      <PartnerBanner />
    </BlueScreen>
  );
}

function AuthenticatedProfile() {
  const router = useRouter();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const buildings = useBuildingStore((s) => s.buildings);
  const requests = useRequestStore((s) => s.requests);
  const certificateCount = useUniversityStore(
    (s) => Object.keys(s.certificatesByCourse).length,
  );

  const journey = useMemo(
    () =>
      computeJourneyProgress({
        user,
        buildings,
        requests,
        certificateCount,
      }),
    [user, buildings, requests, certificateCount],
  );

  const onLogout = () => {
    void (async () => {
      const ok = await confirmAction({
        title: t.profile.logoutTitle,
        message: t.profile.logoutBody,
        confirmText: t.profile.logoutConfirm,
        cancelText: t.common.cancel,
        destructive: true,
      });
      if (!ok) return;
      await logout();
      router.replace('/(auth)/login');
    })();
  };

  if (!user) return null;

  return (
    <BlueScreen>
      <UrCheckerLogo style={styles.logo} />

      <WhiteCard style={styles.userCard}>
        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.avatarInitials ?? 'UC'}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userPhone}>
              {formatPhoneDisplay(user.phone, user.countryCode)}
            </Text>
          </View>
          <Pressable style={styles.editBtn} onPress={() => router.push('/profile/edit')}>
            <Text style={styles.editText}>{t.profile.edit}</Text>
          </Pressable>
        </View>
      </WhiteCard>

      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>{t.profile.myBuildings}</Text>
        <Pressable onPress={() => router.push('/buildings/add')}>
          <Text style={styles.addLink}>{t.profile.add}</Text>
        </Pressable>
      </View>

      <View style={styles.buildingRow}>
        {buildings.slice(0, 2).map((b) => (
          <WhiteCard
            key={b.id}
            style={styles.buildingCard}
            onPress={() => router.push('/buildings')}
          >
            <View style={styles.buildingIcon}>
              {b.buildingStage === 'buying' ? (
                <AppIcon name="homeType" size={18} color={colors.brand.electric} />
              ) : (
                <AppIcon name="constructionSite" size={18} color={colors.brand.electric} />
              )}
            </View>
            <Text style={styles.buildingTitle} numberOfLines={2}>
              {buildingCardTitle(b)}
            </Text>
            <Text style={styles.buildingStage}>
              {BUILDING_STAGE_SHORT[b.buildingStage]}
            </Text>
          </WhiteCard>
        ))}
        {buildings.length === 0 ? (
          <WhiteCard style={styles.buildingCard} onPress={() => router.push('/buildings/add')}>
            <Text style={styles.buildingTitle}>Add your first building</Text>
            <Text style={styles.buildingStage}>{BUILDING_TYPE_LABELS.home}</Text>
          </WhiteCard>
        ) : null}
      </View>

      <View style={styles.journey}>
        <Text style={styles.journeyText}>
          {t.profile.myJourney} · {journey.filled} {t.profile.of} {journey.total}
        </Text>
        <View style={styles.stars}>
          {Array.from({ length: journey.total }, (_, i) => (
            <AppIcon
              name="star"
              key={i}
              size={16}
              color={i < journey.filled ? colors.brand.electric : colors.border.default}
              filled={i < journey.filled}
            />
          ))}
        </View>
      </View>

      <WhiteCard style={styles.menuCard}>
        <MenuRow
          icon={<AppIcon name="homeType" size={20} color={colors.brand.electric} />}
          label={t.profile.menuBuildings}
          onPress={() => router.push('/buildings')}
        />
        <MenuRow
          icon={<AppIcon name="bell" size={20} color={colors.brand.electric} />}
          label={t.profile.menuSettings}
          onPress={() => router.push('/settings')}
        />
        <MenuRow
          icon={<AppIcon name="help" size={20} color={colors.brand.electric} />}
          label={t.profile.menuHelp}
          onPress={() => router.push('/support')}
        />
        <MenuRow
          icon={<AppIcon name="logout" size={20} color={colors.status.error} />}
          label={t.profile.menuLogout}
          danger
          last
          accessibilityLabel={t.profile.menuLogout}
          onPress={onLogout}
        />
      </WhiteCard>

      <PartnerBanner />
    </BlueScreen>
  );
}

function PartnerBanner() {
  const router = useRouter();
  const { t } = useTranslation();
  return (
    <Pressable onPress={() => router.push('/partner')}>
      <WhiteCard style={styles.partnerCard}>
        <View style={styles.partnerRow}>
          <MrCheckerCharacter expression="welcoming" size={44} avatar />
          <View style={styles.partnerText}>
            <Text style={styles.partnerSub}>{t.profile.partnerPrompt}</Text>
            <Text style={styles.partnerCta}>{t.profile.partnerCta}</Text>
          </View>
          <AppIcon name="chevronRight" size={20} color={colors.brand.electric} />
        </View>
      </WhiteCard>
    </Pressable>
  );
}

function MenuRow({
  icon,
  label,
  onPress,
  danger,
  last,
  accessibilityLabel,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  danger?: boolean;
  last?: boolean;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.menuRow, last ? styles.menuRowLast : null]}
      onPress={onPress}
    >
      <View style={styles.menuLeft}>
        {icon}
        <Text style={[styles.menuLabel, danger && styles.menuDanger]}>{label}</Text>
      </View>
      {!danger ? <AppIcon name="chevronRight" size={18} color={colors.text.secondary} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
  benefits: { gap: spacing.sm, marginBottom: spacing.md },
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
  guestNote: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.onBlueMuted,
    marginBottom: spacing['2xl'],
  },
  userCard: { marginBottom: spacing.lg },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    color: colors.white,
  },
  userInfo: { flex: 1 },
  userName: {
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    color: colors.brand.navy,
  },
  userPhone: {
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    color: colors.text.secondary,
    marginTop: 2,
  },
  editBtn: {
    borderWidth: 1.5,
    borderColor: colors.brand.electric,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  editText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.brand.electric,
  },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.white,
  },
  addLink: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.white,
  },
  buildingRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  buildingCard: { flex: 1 },
  buildingIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  buildingTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.brand.navy,
  },
  buildingStage: {
    fontFamily: fontFamilies.semibold,
    fontSize: 10,
    color: colors.brand.electric,
    marginTop: 4,
  },
  journey: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginBottom: spacing.lg,
  },
  journeyText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.brand.navy,
  },
  stars: { flexDirection: 'row', gap: 4 },
  menuCard: { marginBottom: spacing.lg, paddingVertical: spacing.xs },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  menuRowLast: { borderBottomWidth: 0 },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  menuLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: 14,
    color: colors.text.primary,
  },
  menuDanger: { color: colors.status.error },
  partnerCard: { marginBottom: spacing.md },
  partnerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  partnerText: { flex: 1 },
  partnerSub: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.secondary,
  },
  partnerCta: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.brand.electric,
  },
});
