import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card } from './Card';
import { AppText } from '@/components/common/Text';
import { colors, radius, spacing } from '@/theme';

type Props = {
  title: string;
  description: string;
  icon: React.ReactNode;
  onPress?: () => void;
  accent?: string;
};

export function FeatureCard({
  title,
  description,
  icon,
  onPress,
  accent = colors.primary[500],
}: Props) {
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: `${accent}18` }]}>{icon}</View>
      <AppText variant="bodyMedium" style={styles.title}>
        {title}
      </AppText>
      <AppText variant="caption" muted numberOfLines={2}>
        {description}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 140,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    marginBottom: spacing.xs,
  },
});
