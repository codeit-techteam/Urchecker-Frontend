import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import type { ChatAttachment } from '@/types';
import { colors, radius, spacing } from '@/theme';

type Props = {
  attachments: ChatAttachment[];
  onRemove: (id: string) => void;
};

export function ChatAttachmentPreview({ attachments, onRemove }: Props) {
  const images = attachments.filter((a) => a.type === 'image' && a.uri);
  if (!images.length) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {images.map((a) => (
        <View key={a.id} style={styles.wrap}>
          <Image source={{ uri: a.uri }} style={styles.image} />
          <Pressable style={styles.remove} onPress={() => onRemove(a.id)} hitSlop={8}>
            <AppIcon name="close" size={12} color={colors.white} />
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingBottom: spacing.sm },
  wrap: { position: 'relative' },
  image: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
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
});
