import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { MrCheckerCharacter } from '@/components/mr-checker/MrCheckerCharacter';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  title: string;
  subtitle: string;
  onPress: () => void;
};

export function ConversationCard({ title, subtitle, onPress }: Props) {
  return (
    <WhiteCard
      style={styles.card}
      bordered
      borderVariant="soft"
      padding={spacing.md}
      onPress={onPress}
    >
      <View style={styles.row}>
        <MrCheckerCharacter expression="greeting" size={48} avatar />
        <View style={styles.text}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>ANSWERED</Text>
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
    color: colors.text.secondary,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.brand.electric,
    backgroundColor: colors.brand.light,
  },
  badgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.brand.electric,
    letterSpacing: 0.3,
  },
});
