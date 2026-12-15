import React, { useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/icons';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { faqService } from '@/services/support/faq.service';
import { SUPPORT_FAQS } from '@/mocks/support';
import { APP_CONFIG, ENV } from '@/constants/config';
import { useTranslation } from '@/i18n/useTranslation';
import { colors, fontFamilies, radius, spacing } from '@/theme';

export default function SupportScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState(SUPPORT_FAQS[0]?.id ?? '');

  const faqs = useMemo(() => faqService.search(query, SUPPORT_FAQS), [query]);

  const openCall = async () => {
    const phone = ENV.supportPhone || APP_CONFIG.supportPhone;
    if (!phone || phone.includes('99999')) {
      // Keep configured placeholder usable for dialer, but be transparent in demo.
      const url = `tel:${phone.replace(/\s/g, '')}`;
      const can = await Linking.canOpenURL(url);
      if (!can) {
        Alert.alert('Call us', 'Support phone is not available on this device.');
        return;
      }
      await Linking.openURL(url);
      return;
    }
    await Linking.openURL(`tel:${phone.replace(/\s/g, '')}`);
  };

  const openEmail = async () => {
    const email = APP_CONFIG.supportEmail;
    if (!email) {
      Alert.alert('Email us', 'Support email is not configured.');
      return;
    }
    const url = `mailto:${email}?subject=${encodeURIComponent('UrChecker Customer Support')}`;
    const can = await Linking.canOpenURL(url);
    if (!can) {
      Alert.alert('Email us', 'No email app is available on this device.');
      return;
    }
    await Linking.openURL(url);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <BlueStackHeader title={t.support.title} fallbackHref="/(tabs)/profile" />

        <View style={styles.search}>
          <AppIcon name="search" size={18} color={colors.text.secondary} />
          <TextInput
            style={styles.searchInput}
            placeholder={t.support.search}
            placeholderTextColor={colors.text.secondary}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <AppIcon name="close" size={18} color={colors.text.secondary} />
            </Pressable>
          ) : null}
        </View>

        <Text style={styles.groupLabel}>{t.support.commonQuestions}</Text>
        <WhiteCard style={styles.card}>
          {faqs.length === 0 ? (
            <Text style={styles.empty}>{t.support.noResults}</Text>
          ) : (
            faqs.map((faq, index) => {
              const open = openId === faq.id;
              return (
                <View key={faq.id}>
                  <Pressable
                    style={styles.faqRow}
                    onPress={() => setOpenId(open ? '' : faq.id)}
                  >
                    <Text style={styles.faqQ}>{faq.question}</Text>
                    {open ? (
                      <AppIcon name="chevronDown" size={18} color={colors.brand.electric} />
                    ) : (
                      <AppIcon name="chevronRight" size={18} color={colors.text.secondary} />
                    )}
                  </Pressable>
                  {open ? <Text style={styles.faqA}>{faq.answer}</Text> : null}
                  {index < faqs.length - 1 ? <View style={styles.divider} /> : null}
                </View>
              );
            })
          )}
        </WhiteCard>

        <Text style={styles.groupLabel}>{t.support.stillNeedHelp}</Text>
        <View style={styles.helpRow}>
          <HelpTile
            label={t.support.ask}
            onPress={() => router.push('/(tabs)/ask')}
            icon={<MrCheckerCharacter expression="greeting" size={40} avatar />}
          />
          <HelpTile
            label={t.support.call}
            onPress={() => void openCall()}
            icon={<AppIcon name="phone" size={22} color={colors.brand.electric} />}
          />
          <HelpTile
            label={t.support.email}
            onPress={() => void openEmail()}
            icon={<AppIcon name="mail" size={22} color={colors.brand.electric} />}
          />
        </View>

        <View style={styles.links}>
          <Pressable onPress={() => router.push('/profile/terms')}>
            <Text style={styles.link}>{t.support.terms}</Text>
          </Pressable>
          <Pressable onPress={() => router.push('/profile/privacy')}>
            <Text style={styles.link}>{t.support.privacy}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function HelpTile({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.helpTile} onPress={onPress}>
      {icon}
      <Text style={styles.helpLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.brand.electric },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: spacing['3xl'] },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    minHeight: 48,
    marginBottom: spacing.lg,
  },
  searchInput: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    fontSize: 15,
    color: colors.text.primary,
  },
  groupLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.text.onBlueMuted,
    marginBottom: spacing.sm,
  },
  card: { marginBottom: spacing['2xl'] },
  empty: {
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.text.secondary,
    paddingVertical: spacing.md,
    lineHeight: 19,
  },
  faqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  faqQ: {
    flex: 1,
    fontFamily: fontFamilies.semibold,
    fontSize: 14,
    color: colors.text.primary,
  },
  faqA: {
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    color: colors.text.secondary,
    paddingBottom: spacing.md,
    lineHeight: 19,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.light,
  },
  helpRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing['2xl'] },
  helpTile: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 88,
    justifyContent: 'center',
  },
  helpLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.brand.navy,
    textAlign: 'center',
  },
  links: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing['2xl'],
  },
  link: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    color: colors.white,
    textDecorationLine: 'underline',
  },
});
