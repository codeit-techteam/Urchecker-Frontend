import React from 'react';
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { AppIcon } from '@/components/icons';
import { mediaService } from '@/services/media/mediaService';
import type { ChatAttachment } from '@/types';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  attachments: ChatAttachment[];
  onAttachmentsChange: (items: ChatAttachment[]) => void;
  onVoiceUnavailable: (message: string) => void;
  placeholder?: string;
};

export function AskAIInput({
  value,
  onChangeText,
  onSubmit,
  attachments,
  onAttachmentsChange,
  onVoiceUnavailable,
  placeholder = 'Type or speak your question...',
}: Props) {
  const pickImage = () => {
    Alert.alert('Add a photo', 'Choose a source', [
      {
        text: 'Camera',
        onPress: async () => {
          try {
            const photo = await mediaService.capturePhoto();
            if (photo) {
              onAttachmentsChange([
                ...attachments,
                { id: photo.id, type: 'image', uri: photo.uri, title: photo.name },
              ]);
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
            const photos = await mediaService.pickPhotos(1);
            if (photos[0]) {
              onAttachmentsChange([
                ...attachments,
                {
                  id: photos[0].id,
                  type: 'image',
                  uri: photos[0].uri,
                  title: photos[0].name,
                },
              ]);
            }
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

  const onMic = () => {
    onVoiceUnavailable(
      'Voice input is not available in this build. Please type your question or attach a photo.',
    );
    Alert.alert(
      'Voice input unavailable',
      'Speech-to-text is not configured in this app build. Please type your question.',
    );
  };

  return (
    <View>
      {attachments.length > 0 ? (
        <View style={styles.previewRow}>
          {attachments.map((a) =>
            a.uri ? (
              <View key={a.id} style={styles.previewWrap}>
                <Image source={{ uri: a.uri }} style={styles.preview} />
                <Pressable
                  style={styles.remove}
                  onPress={() =>
                    onAttachmentsChange(attachments.filter((x) => x.id !== a.id))
                  }
                  hitSlop={8}
                  accessibilityLabel="Remove photo"
                >
                  <AppIcon name="close" size={12} color={colors.white} />
                </Pressable>
              </View>
            ) : null,
          )}
        </View>
      ) : null}

      <View style={styles.inputWrap}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.text.secondary}
          style={styles.input}
          returnKeyType="send"
          onSubmitEditing={onSubmit}
          blurOnSubmit
        />
        <View style={styles.inputIcons}>
          <Pressable
            onPress={pickImage}
            hitSlop={10}
            accessibilityLabel="Attach photo"
            style={styles.iconBtn}
          >
            <AppIcon
              name="camera"
              size={22}
              color={colors.brand.electric}
              strokeWidth={2.35}
            />
          </Pressable>
          <Pressable
            onPress={onMic}
            hitSlop={10}
            accessibilityLabel="Voice input"
            style={styles.iconBtn}
          >
            <AppIcon
              name="mic"
              size={22}
              color={colors.brand.electric}
              strokeWidth={2.35}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  previewRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  previewWrap: { position: 'relative' },
  preview: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
    backgroundColor: colors.brand.light,
  },
  remove: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: radius.full,
    backgroundColor: colors.brand.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border.default,
    borderRadius: radius.pill,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    minHeight: 50,
    marginBottom: spacing.md,
  },
  input: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    color: colors.text.primary,
    paddingVertical: spacing.sm,
    paddingRight: spacing.sm,
  },
  inputIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
