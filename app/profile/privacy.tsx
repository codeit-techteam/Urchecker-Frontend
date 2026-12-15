import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { BlueScreen } from '@/components/common/BlueScreen';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { colors, fontFamilies, spacing } from '@/theme';

export default function PrivacyScreen() {
  return (
    <BlueScreen>
      <BlueStackHeader title="Privacy Policy" fallbackHref="/(tabs)/profile" />
      <WhiteCard style={styles.card}>
        <Text style={styles.body}>
          We use your mobile number, building details and uploaded reports only to deliver checks,
          quotes and learning progress. Data is stored securely and shared with verified partners
          only when needed for a request you started. You can request account deletion from Settings.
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
