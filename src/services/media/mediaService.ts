import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { generateId } from '@/utils/format';
import type { MediaAttachment } from '@/types';

export const mediaService = {
  async requestCameraPermission(): Promise<boolean> {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    return status === 'granted';
  },

  async requestLibraryPermission(): Promise<boolean> {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return status === 'granted';
  },

  async capturePhoto(): Promise<MediaAttachment | null> {
    const granted = await this.requestCameraPermission();
    if (!granted) throw new Error('Camera permission is required');

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
    });

    if (result.canceled || !result.assets[0]) return null;
    const asset = result.assets[0];
    return {
      id: generateId('img'),
      uri: asset.uri,
      type: 'image',
      name: asset.fileName || 'photo.jpg',
      mimeType: asset.mimeType,
      size: asset.fileSize,
    };
  },

  async pickPhotos(limit = 6): Promise<MediaAttachment[]> {
    const granted = await this.requestLibraryPermission();
    if (!granted) throw new Error('Photo library permission is required');

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: limit,
      quality: 0.8,
    });

    if (result.canceled) return [];
    return result.assets.map((asset) => ({
      id: generateId('img'),
      uri: asset.uri,
      type: 'image' as const,
      name: asset.fileName || 'photo.jpg',
      mimeType: asset.mimeType,
      size: asset.fileSize,
    }));
  },

  async captureVideo(): Promise<MediaAttachment | null> {
    const granted = await this.requestCameraPermission();
    if (!granted) throw new Error('Camera permission is required');

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['videos'],
      videoMaxDuration: 60,
      quality: 0.7,
    });

    if (result.canceled || !result.assets[0]) return null;
    const asset = result.assets[0];
    return {
      id: generateId('vid'),
      uri: asset.uri,
      type: 'video',
      name: asset.fileName || 'video.mp4',
      mimeType: asset.mimeType,
      size: asset.fileSize,
    };
  },

  async pickVideo(): Promise<MediaAttachment | null> {
    const granted = await this.requestLibraryPermission();
    if (!granted) throw new Error('Photo library permission is required');

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      quality: 0.7,
    });

    if (result.canceled || !result.assets[0]) return null;
    const asset = result.assets[0];
    return {
      id: generateId('vid'),
      uri: asset.uri,
      type: 'video',
      name: asset.fileName || 'video.mp4',
      mimeType: asset.mimeType,
      size: asset.fileSize,
    };
  },

  async pickPdf(): Promise<MediaAttachment | null> {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets[0]) return null;
    const asset = result.assets[0];
    return {
      id: generateId('pdf'),
      uri: asset.uri,
      type: 'pdf',
      name: asset.name,
      mimeType: asset.mimeType,
      size: asset.size,
    };
  },
};
