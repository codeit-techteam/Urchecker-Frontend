import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  title: string;
  subtitle: string;
  statusLabel?: string;
  onPress: () => void;
};

export function CallbackHistoryCard({
  title,
  subtitle,
  statusLabel = 'BOOKED',
  onPress,
}: Props) {
  return (
    <WhiteCard
      style={styles.card}
      bordered
      borderVariant="soft"
      padding={spacing.md}
      onPress={onPress}
    >
      <View style={styles.row}>
        <View style={styles.phoneCircle}>
          <AppIcon
            name="phone"
            size={22}
            color={colors.brand.electric}
            strokeWidth={2.35}
          />
        </View>
        <View style={styles.text}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{statusLabel.toUpperCase()}</Text>
        </View>
      </View>
    </WhiteCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 48,
  },
  phoneCircle: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, minWidth: 0 },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    lineHeight: 19,
    color: colors.brand.navy,
  },
  subtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.icon.inactive,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.brand.electric,
  },
  badgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.white,
    letterSpacing: 0.4,
  },
});
