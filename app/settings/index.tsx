import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/icons';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { useAuthStore, useSettingsStore } from '@/store';
import { notificationService } from '@/services/notifications/notificationService';
import { useTranslation } from '@/i18n/useTranslation';
import { formatPhoneDisplay } from '@/utils/format';
import { colors, fontFamilies, radius, spacing } from '@/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);
  const resetOnboarding = useAuthStore((s) => s.resetOnboarding);
  const isLoading = useAuthStore((s) => s.isLoading);
  const language = useSettingsStore((s) => s.language);
  const notifications = useSettingsStore((s) => s.notifications);
  const lessons = useSettingsStore((s) => s.lessons);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const setNotification = useSettingsStore((s) => s.setNotification);
  const setLessonSetting = useSettingsStore((s) => s.setLessonSetting);

  const onTogglePushRelated = async (
    key: 'requestUpdates' | 'newChecks' | 'university',
    value: boolean,
  ) => {
    setNotification(key, value);
    if (!value) return;
    const granted = await notificationService.requestPermissions();
    if (!granted) {
      Alert.alert(
        'Notifications off',
        'UrChecker cannot send push alerts until you enable notifications in system settings.',
      );
    } else {
      await notificationService.ensureAndroidChannel();
      await notificationService.getPushToken();
    }
  };

  const onDelete = () => {
    Alert.alert(
      'Delete account?',
      'This permanently removes your UrChecker account access. Historical requests on partner systems may be retained per policy. This cannot be undone.',
      [
        { text: t.common.cancel, style: 'cancel' },
        {
          text: 'Delete my account',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirm deletion',
              'Type confirmation by tapping Delete again. Local session will clear only after the deletion service accepts the request.',
              [
                { text: t.common.cancel, style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    void (async () => {
                      const result = await deleteAccount();
                      Alert.alert(
                        result.ok ? 'Account deleted' : 'Deletion unavailable',
                        result.message,
                        [
                          {
                            text: 'OK',
                            onPress: () => {
                              if (result.ok) router.replace('/(auth)/login');
                            },
                          },
                        ],
                      );
                    })();
                  },
                },
              ],
            );
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <BlueStackHeader title={t.settings.title} fallbackHref="/(tabs)/profile" />

        <Text style={styles.groupLabel}>{t.settings.language}</Text>
        <WhiteCard style={styles.card}>
          <View style={styles.langRow}>
            {(['en', 'hi'] as const).map((code) => (
              <Pressable
                key={code}
                onPress={() => {
                  setLanguage(code);
                  useAuthStore.getState().updateProfile({ language: code });
                }}
                style={[styles.langBtn, language === code && styles.langBtnOn]}
              >
                <Text style={[styles.langText, language === code && styles.langTextOn]}>
                  {code === 'en' ? t.settings.english : t.settings.hindi}
                </Text>
              </Pressable>
            ))}
          </View>
        </WhiteCard>

        <Text style={styles.groupLabel}>{t.settings.notifications}</Text>
        <WhiteCard style={styles.card}>
          <ToggleRow
            title={t.settings.requestUpdates}
            sub={t.settings.requestUpdatesSub}
            value={notifications.requestUpdates}
            onChange={(v) => void onTogglePushRelated('requestUpdates', v)}
          />
          <ToggleRow
            title={t.settings.newChecks}
            sub={t.settings.newChecksSub}
            value={notifications.newChecks}
            onChange={(v) => void onTogglePushRelated('newChecks', v)}
          />
          <ToggleRow
            title={t.settings.university}
            sub={t.settings.universitySub}
            value={notifications.university}
            onChange={(v) => void onTogglePushRelated('university', v)}
          />
          <ToggleRow
            title={t.settings.whatsapp}
            value={notifications.whatsappUpdates}
            onChange={(v) => setNotification('whatsappUpdates', v)}
            last
          />
        </WhiteCard>

        <Text style={styles.groupLabel}>{t.settings.lessonsData}</Text>
        <WhiteCard style={styles.card}>
          <ToggleRow
            title={t.settings.captions}
            value={lessons.captionsAlwaysOn}
            onChange={(v) => setLessonSetting('captionsAlwaysOn', v)}
          />
          <ToggleRow
            title={t.settings.wifiOnly}
            sub={t.settings.wifiOnlySub}
            value={lessons.wifiOnlyVideos}
            onChange={(v) => setLessonSetting('wifiOnlyVideos', v)}
          />
          <ToggleRow
            title={t.settings.dataSaver}
            sub={t.settings.dataSaverSub}
            value={lessons.dataSaver}
            onChange={(v) => setLessonSetting('dataSaver', v)}
            last
          />
        </WhiteCard>

        <Text style={styles.groupLabel}>{t.settings.account}</Text>
        <WhiteCard style={styles.card}>
          <View style={styles.accountRow}>
            <Text style={styles.accountPhone}>
              {user
                ? formatPhoneDisplay(user.phone, user.countryCode)
                : 'Sign in to manage account'}
            </Text>
            {user ? (
              <Pressable onPress={() => router.push('/(auth)/change-phone')}>
                <Text style={styles.change}>{t.settings.change}</Text>
              </Pressable>
            ) : (
              <Pressable onPress={() => router.push('/(auth)/login')}>
                <Text style={styles.change}>Sign in</Text>
              </Pressable>
            )}
          </View>
          <Pressable
            style={styles.deleteRow}
            disabled={isLoading || !user}
            onPress={onDelete}
          >
            <AppIcon name="trash" size={18} color={colors.status.error} />
            <Text style={styles.deleteText}>{t.settings.deleteAccount}</Text>
          </Pressable>
        </WhiteCard>

        <Pressable
          onPress={() => {
            resetOnboarding();
            router.replace('/(onboarding)/splash');
          }}
          accessibilityRole="button"
          style={styles.resetOnboarding}
        >
          <Text style={styles.resetOnboardingText}>Replay onboarding</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function ToggleRow({
  title,
  sub,
  value,
  onChange,
  last,
}: {
  title: string;
  sub?: string;
  value: boolean;
  onChange: (v: boolean) => void;
  last?: boolean;
}) {
  return (
    <View style={[styles.toggleRow, !last && styles.toggleBorder]}>
      <View style={styles.toggleText}>
        <Text style={styles.toggleTitle}>{title}</Text>
        {sub ? <Text style={styles.toggleSub}>{sub}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.border.default, true: colors.brand.electric }}
        thumbColor={colors.white}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.brand.electric },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: spacing['3xl'] },
  groupLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.text.onBlueMuted,
    letterSpacing: 0.6,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  card: { marginBottom: spacing.sm },
  langRow: {
    flexDirection: 'row',
    backgroundColor: colors.brand.light,
    borderRadius: radius.pill,
    padding: 4,
  },
  langBtn: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  langBtnOn: { backgroundColor: colors.brand.electric },
  langText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    color: colors.brand.electric,
  },
  langTextOn: { color: colors.white },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  toggleBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  toggleText: { flex: 1 },
  toggleTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: 14,
    color: colors.text.primary,
  },
  toggleSub: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: 2,
  },
  accountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  accountPhone: {
    fontFamily: fontFamilies.medium,
    fontSize: 15,
    color: colors.text.primary,
    flex: 1,
    paddingRight: spacing.md,
  },
  change: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.brand.electric,
  },
  deleteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  deleteText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 14,
    color: colors.status.error,
  },
  resetOnboarding: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  resetOnboardingText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    color: colors.white,
    textDecorationLine: 'underline',
  },
});
