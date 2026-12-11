import React from 'react';
import { StyleSheet } from 'react-native';
import { BlueScreen } from '@/components/common/BlueScreen';
import { UrCheckerLogo } from '@/components/common/UrCheckerLogo';
import { RequestsEmptyState } from '@/components/requests/RequestsEmptyState';
import { spacing } from '@/theme';

export default function RequestsEmptyScreen() {
  return (
    <BlueScreen contentStyle={styles.content}>
      <UrCheckerLogo style={styles.logo} />
      <RequestsEmptyState />
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
  },
  logo: {
    marginBottom: spacing.lg,
  },
});