import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Download, FileText } from 'lucide-react-native';
import { WhiteCard } from '@/components/cards/WhiteCard';
import type { PdfGuide } from '@/types';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  guide: PdfGuide;
  onPress: () => void;
};

export function FreeGuideCard({ guide, onPress }: Props) {
  return (
    <WhiteCard style={styles.card} bordered onPress={onPress}>
      <View style={styles.row}>
        <FileText size={22} color={colors.brand.electric} />
        <View style={styles.text}>
          <Text style={styles.title}>{guide.title}</Text>
          <Text style={styles.meta}>
            PDF · {guide.pages} pages · {guide.fileSizeLabel}
          </Text>
        </View>
        <View style={styles.download}>
          <Download size={18} color={colors.brand.electric} />
        </View>
      </View>
    </WhiteCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.sm,
    borderBottomWidth: 3,
    borderColor: colors.brand.navy,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: { flex: 1 },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.brand.navy,
  },
  meta: {
    fontFamily: fontFamilies.regular,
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
