import * as DocumentPicker from 'expo-document-picker';
import { generateId } from '@/utils/format';
import type { UploadedReportDocument } from '@/types/report';

/** Max report file size for frontend-only validation (10 MB). */
export const MAX_REPORT_FILE_BYTES = 10 * 1024 * 1024;

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
] as const;

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'] as const;

export type DocumentPickErrorCode =
  | 'cancelled'
  | 'unsupported_format'
  | 'file_too_large'
  | 'unknown';

export class DocumentPickError extends Error {
  code: DocumentPickErrorCode;

  constructor(code: DocumentPickErrorCode, message: string) {
    super(message);
    this.code = code;
    this.name = 'DocumentPickError';
  }
}

function extensionOf(name: string): string {
  const idx = name.lastIndexOf('.');
  return idx >= 0 ? name.slice(idx).toLowerCase() : '';
}

function isAllowedFile(name: string, mimeType?: string | null): boolean {
  const ext = extensionOf(name);
  if (ALLOWED_EXTENSIONS.includes(ext as (typeof ALLOWED_EXTENSIONS)[number])) {
    return true;
  }
  if (mimeType && ALLOWED_MIME_TYPES.includes(mimeType as (typeof ALLOWED_MIME_TYPES)[number])) {
    return true;
  }
  return false;
}

function resolveType(name: string, mimeType?: string | null): UploadedReportDocument['type'] {
  const ext = extensionOf(name);
  if (ext === '.pdf' || mimeType === 'application/pdf') return 'pdf';
  return 'image';
}

export function formatFileSize(bytes?: number): string {
  if (bytes == null || Number.isNaN(bytes)) return 'Unknown size';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const documentService = {
  maxBytes: MAX_REPORT_FILE_BYTES,

  /**
   * Opens the device document picker for PDF / JPG / PNG.
   * Does not upload to a server — returns a local URI + metadata only.
   */
  async pickReportDocument(): Promise<UploadedReportDocument | null> {
    const result = await DocumentPicker.getDocumentAsync({
      type: [...ALLOWED_MIME_TYPES],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled || !result.assets?.[0]) {
      return null;
    }

    const asset = result.assets[0];
    const name = asset.name || 'report';
    const mimeType = asset.mimeType ?? undefined;
    const size = asset.size ?? undefined;

    if (!isAllowedFile(name, mimeType)) {
      throw new DocumentPickError(
        'unsupported_format',
        'Please choose a PDF, JPG, or PNG file.',
      );
    }

    if (size != null && size > MAX_REPORT_FILE_BYTES) {
      throw new DocumentPickError(
        'file_too_large',
        `File is too large. Maximum size is ${formatFileSize(MAX_REPORT_FILE_BYTES)}.`,
      );
    }

    return {
      id: generateId('report'),
      uri: asset.uri,
      name,
      mimeType,
      size,
      type: resolveType(name, mimeType),
    };
  },
};
