import React from 'react';
import { StyleSheet, View } from 'react-native';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { Card } from './Card';
import { AppText } from '@/components/common/Text';
import { Button } from '@/components/buttons/Button';
import { colors, radius, spacing } from '@/theme';

type Props = {
  title?: string;
  message: string;
  ctaLabel?: string;
  onPress?: () => void;
};

export function MrCheckerCard({
  title = 'Mr. Checker',
  message,
  ctaLabel,
  onPress,
}: Props) {
  return (
    <Card style={styles.card} padded>
      <View style={styles.row}>
        <View style={styles.avatar}>
          <MrCheckerCharacter expression="explaining" size={48} avatar />
        </View>
        <View style={styles.content}>
          <AppText variant="caption" style={styles.eyebrow}>
            Your property assistant
          </AppText>
          <AppText variant="h4">{title}</AppText>
          <AppText variant="bodySmall" muted style={styles.message}>
            {message}
          </AppText>
        </View>
      </View>
      {ctaLabel && onPress ? (
        <View style={styles.cta}>
          <Button title={ctaLabel} onPress={onPress} size="sm" />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.primary[50],
    borderColor: colors.primary[100],
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  eyebrow: {
    color: colors.primary[600],
    marginBottom: 2,
  },
  message: {
    marginTop: spacing.xs,
  },
  cta: {
    marginTop: spacing.lg,
  },
});
