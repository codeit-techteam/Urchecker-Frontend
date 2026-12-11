import { Alert, Share } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { PDF_GUIDES } from '@/services/university/university.mock';
import type { DownloadedGuide, PdfGuide } from '@/types';

export type PdfDownloadProgress = {
  guideId: string;
  progress: number;
  status: 'idle' | 'downloading' | 'completed' | 'error';
  errorMessage?: string;
};

export function getGuides(): PdfGuide[] {
  return PDF_GUIDES;
}

export function getGuideById(guideId: string): PdfGuide | undefined {
  return PDF_GUIDES.find((g) => g.id === guideId);
}

export async function shareGuide(guide: PdfGuide): Promise<void> {
  try {
    await Share.share({
      message: `${guide.title}\n${guide.description}\n${guide.fileUrl}`,
      url: guide.fileUrl,
      title: guide.title,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Share cancelled';
    if (!/cancel/i.test(message)) {
      Alert.alert('Share failed', message);
    }
  }
}

function localFileName(guide: PdfGuide): string {
  const safe = guide.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  return `urchecker-${guide.id}-${safe}.pdf`;
}

export async function downloadGuide(
  guide: PdfGuide,
  onProgress?: (progress: number) => void,
): Promise<DownloadedGuide> {
  const fileName = localFileName(guide);
  const target = `${FileSystem.cacheDirectory}${fileName}`;

  const info = await FileSystem.getInfoAsync(target);
  if (info.exists) {
    onProgress?.(1);
    return {
      guideId: guide.id,
      localUri: target,
      downloadedAt: new Date().toISOString(),
      fileName,
    };
  }

  const result = await FileSystem.downloadAsync(guide.fileUrl, target);

  // downloadAsync does not stream progress callbacks on all platforms;
  // mark complete once the file lands.
  onProgress?.(1);

  if (result.status !== 200) {
    throw new Error(`Download failed with status ${result.status}`);
  }

  return {
    guideId: guide.id,
    localUri: result.uri,
    downloadedAt: new Date().toISOString(),
    fileName,
  };
}

export async function openDownloadedGuide(localUri: string, title: string): Promise<void> {
  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    Alert.alert('Saved', `${title} is saved in the app cache and ready to share from a device build.`);
    return;
  }
  await Sharing.shareAsync(localUri, {
    mimeType: 'application/pdf',
    dialogTitle: title,
    UTI: 'com.adobe.pdf',
  });
}
