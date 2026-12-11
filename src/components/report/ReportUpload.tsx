import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Upload, X } from 'lucide-react-native';
import {
  DocumentPickError,
  documentService,
  formatFileSize,
} from '@/services/document/document.service';
import type { UploadedReportDocument } from '@/types/report';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  document: UploadedReportDocument | null;
  onSelected: (doc: UploadedReportDocument) => void;
  onCleared: () => void;
  style?: ViewStyle;
};

export function ReportUpload({ document, onSelected, onCleared, style }: Props) {
  const [busy, setBusy] = useState(false);

  const pick = async () => {
    setBusy(true);
    try {
      const file = await documentService.pickReportDocument();
      if (file) onSelected(file);
    } catch (e) {
      const message =
        e instanceof DocumentPickError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Could not add file';
      Alert.alert('Report upload', message);
    } finally {
      setBusy(false);
    }
  };

  if (document) {
    return (
      <View style={[styles.selected, style]}>
        <View style={styles.meta}>
          <Text style={styles.fileName} numberOfLines={1}>
            {document.name}
          </Text>
          <Text style={styles.fileMeta}>
            {(document.mimeType || document.type).toUpperCase()}
            {' · '}
            {formatFileSize(document.size)}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Remove report"
          onPress={onCleared}
          hitSlop={8}
          style={styles.clearBtn}
        >
          <X color={colors.white} size={18} strokeWidth={2.5} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => void pick()}
          disabled={busy}
          style={styles.replaceBtn}
        >
          <Text style={styles.replaceText}>REPLACE</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      disabled={busy}
      onPress={() => void pick()}
      style={({ pressed }) => [
        styles.upload,
        pressed && styles.uploadPressed,
        style,
      ]}
    >
      <Upload color={colors.white} size={20} />
      <Text style={styles.uploadText}>ADD YOUR REPORT (OPTIONAL)</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  upload: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.8)',
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
  },
  uploadPressed: { opacity: 0.9 },
  uploadText: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.white,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  selected: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.8)',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  meta: { flex: 1, minWidth: 0 },
  fileName: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    color: colors.white,
  },
  fileMeta: {
    marginTop: 2,
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    color: colors.text.onBlueMuted,
  },
  clearBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  replaceBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  replaceText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.white,
    letterSpacing: 0.4,
  },
});
