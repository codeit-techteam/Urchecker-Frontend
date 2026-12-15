import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import type { PdfGuide } from '@/types';
import { colors, fontFamilies, radius, shadows, spacing } from '@/theme';

type Props = {
  guide: PdfGuide;
  onPress: () => void;
};

export function FreeGuideCard({ guide, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open ${guide.title}`}
      style={styles.pressable}
    >
      {({ pressed }) => (
        <View style={[styles.card, shadows.sm, pressed && styles.pressed]}>
          <View style={styles.iconBox}>
            <AppIcon name="pdf" size={20} color={colors.brand.electric} />
          </View>
          <View style={styles.text}>
            <Text style={styles.title} numberOfLines={1}>
              {guide.title}
            </Text>
            <Text style={styles.meta}>
              PDF · {guide.pages} pages · {guide.fileSizeLabel}
            </Text>
          </View>
          <View style={styles.download}>
            <AppIcon name="download" size={16} color={colors.brand.electric} />
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    alignSelf: 'stretch',
    marginBottom: spacing.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.brand.navy,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 72,
  },
  pressed: {
    opacity: 0.92,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, minWidth: 0 },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.brand.navy,
  },
  meta: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: 2,
  },
  download: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
