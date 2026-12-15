import React from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { AppIcon } from '@/components/icons';
import { ChatAttachmentPreview } from '@/components/chat/ChatAttachmentPreview';
import { mediaService } from '@/services/media/mediaService';
import type { ChatAttachment } from '@/types';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  attachments: ChatAttachment[];
  onAddAttachment: (item: ChatAttachment) => void;
  onRemoveAttachment: (id: string) => void;
  disabled?: boolean;
};

export function ChatComposer({
  value,
  onChangeText,
  onSend,
  attachments,
  onAddAttachment,
  onRemoveAttachment,
  disabled,
}: Props) {
  const canSend = Boolean(value.trim() || attachments.length) && !disabled;

  const pickImage = () => {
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
            const photos = await mediaService.pickPhotos(1);
            if (photos[0]) {
              onAddAttachment({
                id: photos[0].id,
                type: 'image',
                uri: photos[0].uri,
                title: photos[0].name,
              });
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
    Alert.alert(
      'Voice input unavailable',
      'Speech-to-text is not configured in this app build. Please type your question.',
    );
  };

  return (
    <View>
      <ChatAttachmentPreview attachments={attachments} onRemove={onRemoveAttachment} />
      <View style={styles.composer}>
        <Pressable onPress={pickImage} hitSlop={8} accessibilityLabel="Attach photo">
          <AppIcon name="camera" size={22} color={colors.brand.electric} />
        </Pressable>
        <TextInput
          style={styles.input}
          placeholder="Ask anything..."
          placeholderTextColor={colors.text.secondary}
          value={value}
          onChangeText={onChangeText}
          multiline
          editable={!disabled}
        />
        <Pressable onPress={onMic} hitSlop={8} accessibilityLabel="Voice input">
          <AppIcon name="mic" size={22} color={colors.brand.electric} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          onPress={onSend}
          style={[styles.sendBtn, !canSend && styles.sendBtnDisabled]}
          disabled={!canSend}
        >
          <AppIcon name="send" size={18} color={colors.white} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.brand.navy,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    color: colors.text.primary,
    paddingVertical: 4,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.45 },
});
