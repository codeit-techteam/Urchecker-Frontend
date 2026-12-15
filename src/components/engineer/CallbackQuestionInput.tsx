import React from 'react';
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { mediaService } from '@/services/media/mediaService';
import type { ChatAttachment } from '@/types';
import { colors, fontFamilies, radius, spacing } from '@/theme';

const MIN = 10;
const MAX = 1000;

type Props = {
  value: string;
  onChange: (text: string) => void;
  attachments: ChatAttachment[];
  onAddAttachment: (item: ChatAttachment) => void;
  onRemoveAttachment: (id: string) => void;
  placeholder?: string;
};

export function CallbackQuestionInput({
  value,
  onChange,
  attachments,
  onAddAttachment,
  onRemoveAttachment,
  placeholder = 'Tell us what you need help with...',
}: Props) {
  const count = value.trim().length;

  const addPhoto = () => {
    Alert.alert('Add a photo', 'Choose a source', [
      {
        text: 'Camera',
        onPress: async () => {
          try {
            const photo = await mediaService.capturePhoto();
            if (photo) {
              onAddAttachment({
                id: photo.id,
                type: 'image',
                uri: photo.uri,
                title: photo.name,
              });
            }
          } catch (e) {
            Alert.alert(
              'Camera unavailable',
              e instanceof Error ? e.message : 'Could not open camera',
            );
          }
        },
      },
      {
        text: 'Gallery',
        onPress: async () => {
          try {
            const photos = await mediaService.pickPhotos(3);
            photos.forEach((p) =>
              onAddAttachment({
                id: p.id,
                type: 'image',
                uri: p.uri,
                title: p.name,
              }),
            );
          } catch (e) {
            Alert.alert(
              'Gallery unavailable',
              e instanceof Error ? e.message : 'Could not open gallery',
            );
          }
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <View>
      <TextInput
        style={styles.textArea}
        multiline
        value={value}
        onChangeText={(t) => onChange(t.slice(0, MAX))}
        placeholder={placeholder}
        placeholderTextColor={colors.text.secondary}
        textAlignVertical="top"
      />
      <Text style={styles.counter}>
        {count}/{MAX}
        {count > 0 && count < MIN ? ` · min ${MIN}` : ''}
      </Text>

      <View style={styles.photoRow}>
        <View style={styles.thumbs}>
          <Text style={styles.photoLabel}>
            {attachments.length ? 'Photo from your chat' : 'Photos (optional)'}
          </Text>
          <View style={styles.thumbRow}>
            {attachments.map((a) =>
              a.uri ? (
                <Pressable key={a.id} onLongPress={() => onRemoveAttachment(a.id)}>
                  <Image source={{ uri: a.uri }} style={styles.thumb} />
                </Pressable>
              ) : (
                <View key={a.id} style={[styles.thumb, styles.thumbEmpty]}>
                  <Text style={styles.thumbEmptyText}>Photo</Text>
                </View>
              ),
            )}
          </View>
          {attachments.length > 0 ? (
            <Text style={styles.hint}>Long-press a photo to remove</Text>
          ) : null}
        </View>
        <Pressable style={styles.addBtn} onPress={addPhoto}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  textArea: {
    minHeight: 88,
    borderWidth: 1.5,
    borderColor: colors.brand.electric,
    borderRadius: radius.md,
    padding: spacing.md,
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    color: colors.text.primary,
  },
  counter: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.text.secondary,
    textAlign: 'right',
  },
  photoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  thumbs: { flex: 1 },
  photoLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  thumbRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  thumb: { width: 56, height: 56, borderRadius: radius.sm },
  thumbEmpty: {
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbEmptyText: {
    fontFamily: fontFamilies.medium,
    fontSize: 10,
    color: colors.text.secondary,
  },
  hint: {
    marginTop: spacing.xs,
    fontFamily: fontFamilies.regular,
    fontSize: 10,
    color: colors.text.secondary,
  },
  addBtn: {
    borderWidth: 1.5,
    borderColor: colors.brand.electric,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    alignSelf: 'center',
  },
  addBtnText: {
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    color: colors.brand.electric,
  },
});
