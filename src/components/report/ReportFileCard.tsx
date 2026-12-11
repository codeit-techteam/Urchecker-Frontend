import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Check, FileText, X } from 'lucide-react-native';
import type { UploadedReportDocument } from '@/types/report';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  document: UploadedReportDocument;
  onRemove?: () => void;
  style?: ViewStyle;
};

export function ReportFileCard({ document, onRemove, style }: Props) {
  return (
    <View style={[styles.bar, style]}>
      <FileText color={colors.white} size={20} />
      <Text style={styles.fileName} numberOfLines={1}>
        {document.name}
      </Text>
      <View style={styles.added}>
        <Check color={colors.white} size={14} strokeWidth={3} />
        <Text style={styles.addedText}>ADDED</Text>
      </View>
      {onRemove ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Remove document"
          onPress={onRemove}
          hitSlop={8}
          style={styles.remove}
        >
          <X color={colors.white} size={16} strokeWidth={2.5} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.75)',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  fileName: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.white,
  },
  added: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addedText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.white,
    letterSpacing: 0.4,
  },
  remove: {
    marginLeft: 2,
    padding: 2,
  },
});
