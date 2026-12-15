import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { AppIcon } from '@/components/icons';
import {
  DocumentPickError,
  documentService,
  formatFileSize,
  MAX_REPORT_FILE_LABEL,
} from '@/services/document/document.service';
import type { UploadedReportDocument } from '@/types/report';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  document: UploadedReportDocument | null;
  onSelected: (doc: UploadedReportDocument) => void;
  onCleared: () => void;
  required?: boolean;
  style?: ViewStyle;
};

export function ReportUpload({
  document,
  onSelected,
  onCleared,
  required = false,
  style,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runPick = async (picker: () => Promise<UploadedReportDocument | null>) => {
    setBusy(true);
    setError(null);
    try {
      const file = await picker();
      if (file) onSelected(file);
    } catch (e) {
      const message =
        e instanceof DocumentPickError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Could not add file';
      setError(message);
      Alert.alert('Report upload', message);
    } finally {
      setBusy(false);
    }
  };

  if (document) {
    return (
      <View style={[styles.selected, style]}>
        {document.type === 'image' ? (
          <Image source={{ uri: document.uri }} style={styles.preview} />
        ) : (
          <View style={styles.pdfBadge}>
            <AppIcon name="pdf" color={colors.brand.electric} size={22} />
            <Text style={styles.pdfBadgeText}>PDF</Text>
          </View>
        )}
        <View style={styles.meta}>
          <Text style={styles.readyLabel}>Report added</Text>
          <Text style={styles.fileName} numberOfLines={1}>
            {document.name}
          </Text>
          <Text style={styles.fileMeta}>
            {(document.type === 'pdf' ? 'PDF' : 'Photo')}
            {' · '}
            {formatFileSize(document.size)}
          </Text>
          <View style={styles.readableRow}>
            <AppIcon name="check" state="success" size={14} strokeWidth={2.6} />
            <Text style={styles.readableText}>
              {document.readableReason ?? 'File opened successfully.'}
            </Text>
          </View>
        </View>
        <View style={styles.selectedActions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => void runPick(() => documentService.pickReportDocument())}
            disabled={busy}
            style={styles.replaceBtn}
          >
            <Text style={styles.replaceText}>{busy ? 'Checking…' : 'Replace'}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Remove report"
            onPress={onCleared}
            hitSlop={8}
            style={styles.clearBtn}
          >
            <AppIcon name="close" color={colors.brand.navy} size={16} strokeWidth={2.4} />
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.panel, style]}>
      <View style={styles.headerRow}>
        <Text style={styles.panelTitle}>
          {required ? 'Upload your report' : 'Add your report'}
        </Text>
        <View style={styles.limitPill}>
          <Text style={styles.limitText}>Max {MAX_REPORT_FILE_LABEL}</Text>
        </View>
      </View>
      <Text style={styles.panelHint}>
        {required
          ? 'Add a PDF or JPEG, or take a photo of the report.'
          : 'Optional. PDF, JPEG, or a camera photo.'}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Upload PDF or JPEG"
        disabled={busy}
        onPress={() => void runPick(() => documentService.pickReportDocument())}
        style={styles.dropzonePress}
      >
        <View style={styles.dropzone}>
          <View style={styles.dropIcon}>
            {busy ? (
              <ActivityIndicator color={colors.brand.electric} />
            ) : (
              <AppIcon name="upload" color={colors.brand.electric} size={24} />
            )}
          </View>
          <Text style={styles.dropTitle}>
            {busy ? 'Checking file…' : 'Upload PDF or JPEG'}
          </Text>
          <Text style={styles.dropHint}>Choose a file from your phone</Text>
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Take a photo"
        disabled={busy}
        onPress={() => void runPick(() => documentService.captureReportPhoto())}
        style={styles.cameraPress}
      >
        <View style={styles.cameraCard}>
          <View style={styles.cameraIcon}>
            <AppIcon name="camera" color={colors.white} size={22} />
          </View>
          <View style={styles.cameraCopy}>
            <Text style={styles.cameraTitle}>Take a photo</Text>
            <Text style={styles.cameraHint}>Use the camera for a clear page</Text>
          </View>
          <AppIcon name="chevronRight" color={colors.white} size={18} />
        </View>
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  panelTitle: {
    flex: 1,
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.white,
  },
  limitPill: {
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  limitText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.white,
    letterSpacing: 0.3,
  },
  panelHint: {
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.text.onBlueMuted,
    marginBottom: spacing.xs,
  },
  dropzonePress: {
    alignSelf: 'stretch',
  },
  dropzone: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.78)',
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
  },
  dropIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  dropTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    color: colors.white,
    textAlign: 'center',
  },
  dropHint: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.text.onBlueMuted,
    textAlign: 'center',
  },
  cameraPress: {
    alignSelf: 'stretch',
  },
  cameraCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.55)',
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 68,
  },
  cameraIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraCopy: {
    flex: 1,
    minWidth: 0,
  },
  cameraTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 15,
    color: colors.white,
  },
  cameraHint: {
    marginTop: 2,
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.onBlueMuted,
  },
  error: {
    fontFamily: fontFamilies.semibold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.brand.yellow,
  },
  selected: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  preview: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.brand.light,
  },
  pdfBadge: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand.light,
    gap: 2,
  },
  pdfBadgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 10,
    color: colors.brand.electric,
    letterSpacing: 0.4,
  },
  meta: { flex: 1, minWidth: 0 },
  readyLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.brand.electric,
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  fileName: {
    fontFamily: fontFamilies.semibold,
    fontSize: 14,
    color: colors.brand.navy,
  },
  fileMeta: {
    marginTop: 2,
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.secondary,
  },
  readableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  readableText: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    lineHeight: 15,
    color: colors.brand.navy,
  },
  selectedActions: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  clearBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand.light,
  },
  replaceBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  replaceText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.brand.electric,
  },
});
