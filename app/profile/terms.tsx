import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { BlueScreen } from '@/components/common/BlueScreen';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { colors, fontFamilies, spacing } from '@/theme';

export default function TermsScreen() {
  return (
    <BlueScreen>
      <BlueStackHeader title="Terms of Use" fallbackHref="/(tabs)/profile" />
      <WhiteCard style={styles.card}>
        <Text style={styles.body}>
          UrChecker provides learning content and connects you with verified engineers and labs for
          building checks. Guidance in the app is informational and does not replace licensed
          professional advice in emergencies. Quotes, visits and reports are subject to separate
          service terms shared by email before you confirm.
        </Text>
      </WhiteCard>
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: spacing.lg },
  body: {
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 22,
    color: colors.brand.navy,
  },
});
