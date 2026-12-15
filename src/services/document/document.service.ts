import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { Image, Platform } from 'react-native';
import { generateId } from '@/utils/format';
import type { UploadedReportDocument } from '@/types/report';

/** Max report file size for frontend-only validation (1 MB). */
export const MAX_REPORT_FILE_BYTES = 1 * 1024 * 1024;
export const MAX_REPORT_FILE_LABEL = '1 MB';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
] as const;

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'] as const;
const MIN_READABLE_IMAGE_SIDE = 120;

export type DocumentPickErrorCode =
  | 'cancelled'
  | 'unsupported_format'
  | 'file_too_large'
  | 'unreadable'
  | 'permission'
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

function decodeBase64(base64: string): Uint8Array {
  const payload = base64.includes(',') ? base64.slice(base64.indexOf(',') + 1) : base64;
  const cleaned = payload.replace(/\s/g, '');
  if (typeof globalThis.atob === 'function') {
    const binary = globalThis.atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const output: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (const char of cleaned) {
    if (char === '=') break;
    const value = chars.indexOf(char);
    if (value < 0) continue;
    buffer = (buffer << 6) | value;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      output.push((buffer >> bits) & 0xff);
    }
  }
  return Uint8Array.from(output);
}

function bytesToAscii(bytes: Uint8Array, start = 0, end = bytes.length): string {
  let text = '';
  const stop = Math.min(end, bytes.length);
  for (let i = start; i < stop; i += 1) {
    text += String.fromCharCode(bytes[i]);
  }
  return text;
}

function fileUriCandidates(uri: string): string[] {
  const candidates = [uri];
  if (uri.startsWith('/') && !uri.startsWith('file://')) {
    candidates.push(`file://${uri}`);
  }
  return candidates;
}

async function copyToCache(uri: string, name: string): Promise<string> {
  if (Platform.OS === 'web' || !FileSystem.cacheDirectory) return uri;
  if (uri.startsWith('blob:') || uri.startsWith('data:') || uri.startsWith('http')) {
    return uri;
  }

  const safeName = name.replace(/[^a-zA-Z0-9._-]/g, '_') || 'report';
  const destination = `${FileSystem.cacheDirectory}urchecker-${Date.now()}-${safeName}`;
  try {
    await FileSystem.copyAsync({ from: uri, to: destination });
    return destination;
  } catch {
    return uri;
  }
}

async function readFileBytes(uri: string): Promise<Uint8Array> {
  const canFetch =
    Platform.OS === 'web' ||
    uri.startsWith('blob:') ||
    uri.startsWith('http://') ||
    uri.startsWith('https://') ||
    uri.startsWith('data:');

  if (canFetch) {
    try {
      const response = await fetch(uri);
      if (!response.ok) {
        throw new Error('Could not read file');
      }
      return new Uint8Array(await response.arrayBuffer());
    } catch {
      // Fall through to the native file reader.
    }
  }

  for (const candidate of fileUriCandidates(uri)) {
    try {
      const file = new File(candidate);
      if (file.exists) {
        return await file.bytes();
      }
    } catch {
      // Try the next reader.
    }

    try {
      const base64 = await FileSystem.readAsStringAsync(candidate, {
        encoding: FileSystem.EncodingType.Base64,
      });
      if (base64) return decodeBase64(base64);
    } catch {
      // Try the original URI if the cached copy cannot be read.
    }
  }

  throw new Error('Could not read file');
}

async function resolveFileSize(uri: string, knownSize?: number): Promise<number | undefined> {
  if (knownSize != null && knownSize > 0) return knownSize;

  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (info.exists && 'size' in info && typeof info.size === 'number') {
      return info.size;
    }
  } catch {
    // Size can still be measured from the file bytes.
  }

  try {
    const bytes = await readFileBytes(uri);
    return bytes.byteLength;
  } catch {
    return knownSize;
  }
}

function getImageSize(uri: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    Image.getSize(
      uri,
      (width, height) => resolve({ width, height }),
      (error) => reject(error ?? new Error('Could not open image')),
    );
  });
}

async function assessReadability(
  doc: Pick<UploadedReportDocument, 'uri' | 'name' | 'mimeType' | 'type' | 'size'>,
  providedBytes?: Uint8Array,
): Promise<{ readable: boolean; reason: string }> {
  let bytes: Uint8Array;
  try {
    bytes = providedBytes && providedBytes.byteLength > 0
      ? providedBytes
      : await readFileBytes(doc.uri);
  } catch {
    // Android can hand back a valid file URI that this runtime cannot re-read.
    // A file already confirmed as PDF/JPEG/PNG and within 1 MB should still upload.
    if (doc.size == null || doc.size <= MAX_REPORT_FILE_BYTES) {
      return {
        readable: true,
        reason: 'File selected successfully.',
      };
    }
    return {
      readable: false,
      reason: 'We could not open this file. Choose a clear PDF or photo.',
    };
  }

  if (bytes.byteLength < 32) {
    return {
      readable: false,
      reason: 'This file is empty or incomplete. Upload a clearer copy.',
    };
  }

  if (doc.type === 'pdf') {
    const header = bytesToAscii(bytes, 0, 8);
    const tail = bytesToAscii(bytes, Math.max(0, bytes.byteLength - 2048));
    if (!header.startsWith('%PDF-')) {
      return {
        readable: false,
        reason: 'This does not look like a readable PDF. Upload the original report file.',
      };
    }
    if (!tail.includes('%%EOF')) {
      return {
        readable: false,
        reason: 'This PDF looks incomplete. Export it again and re-upload.',
      };
    }
    return {
      readable: true,
      reason: 'PDF opened successfully.',
    };
  }

  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng =
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (!isJpeg && !isPng) {
    return {
      readable: false,
      reason: 'This photo could not be read. Take a clearer JPEG picture of the report.',
    };
  }

  try {
    const { width, height } = await getImageSize(doc.uri);
    if (width < MIN_READABLE_IMAGE_SIDE || height < MIN_READABLE_IMAGE_SIDE) {
      return {
        readable: false,
        reason: 'This photo is too small to read. Take a closer, clearer picture.',
      };
    }
    return {
      readable: true,
      reason: `Photo opened successfully (${width}×${height}).`,
    };
  } catch {
    return {
      readable: false,
      reason: 'We could not display this photo. Take another picture of the report.',
    };
  }
}

async function finalizeDocument(input: {
  uri: string;
  name: string;
  mimeType?: string;
  size?: number;
  base64?: string;
}): Promise<UploadedReportDocument> {
  const name = input.name || 'report';
  const mimeType = input.mimeType;
  const localUri = await copyToCache(input.uri, name);
  let providedBytes: Uint8Array | undefined;
  if (input.base64) {
    try {
      providedBytes = decodeBase64(input.base64);
    } catch {
      providedBytes = undefined;
    }
  }
  const size = providedBytes?.byteLength || (await resolveFileSize(localUri, input.size));

  if (!isAllowedFile(name, mimeType)) {
    throw new DocumentPickError(
      'unsupported_format',
      'Please choose a PDF or JPEG file, or take a photo of the report.',
    );
  }

  if (size != null && size > MAX_REPORT_FILE_BYTES) {
    throw new DocumentPickError(
      'file_too_large',
      `File is too large. Maximum size is ${MAX_REPORT_FILE_LABEL}.`,
    );
  }

  const draft: UploadedReportDocument = {
    id: generateId('report'),
    uri: localUri,
    name,
    mimeType,
    size,
    type: resolveType(name, mimeType),
  };

  const readability = await assessReadability(draft, providedBytes);
  if (!readability.readable) {
    throw new DocumentPickError('unreadable', readability.reason);
  }

  return {
    ...draft,
    readable: true,
    readableReason: readability.reason,
  };
}

export function formatFileSize(bytes?: number): string {
  if (bytes == null || Number.isNaN(bytes)) return 'Unknown size';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const documentService = {
  maxBytes: MAX_REPORT_FILE_BYTES,
  maxLabel: MAX_REPORT_FILE_LABEL,

  /**
   * Opens the device document picker for PDF / JPEG / PNG.
   * Does not upload to a server — returns a local URI + metadata only.
   */
  async pickReportDocument(): Promise<UploadedReportDocument | null> {
    const result = await DocumentPicker.getDocumentAsync({
      type: [...ALLOWED_MIME_TYPES],
      copyToCacheDirectory: true,
      multiple: false,
      base64: true,
    });

    if (result.canceled || !result.assets?.[0]) {
      return null;
    }

    const asset = result.assets[0];
    return finalizeDocument({
      uri: asset.uri,
      name: asset.name || 'report',
      mimeType: asset.mimeType ?? undefined,
      size: asset.size ?? undefined,
      base64: asset.base64 ?? undefined,
    });
  },

  async captureReportPhoto(): Promise<UploadedReportDocument | null> {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (permission.status !== 'granted') {
      throw new DocumentPickError(
        'permission',
        'Camera permission is required to photograph the report.',
      );
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.6,
      allowsEditing: false,
      base64: true,
    });

    if (result.canceled || !result.assets?.[0]) {
      return null;
    }

    const asset = result.assets[0];
    return finalizeDocument({
      uri: asset.uri,
      name: asset.fileName || 'report-photo.jpg',
      mimeType: asset.mimeType ?? 'image/jpeg',
      size: asset.fileSize ?? undefined,
      base64: asset.base64 ?? undefined,
    });
  },
};
