import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { AppText } from '@/components/common/Text';
import { colors, radius, spacing } from '@/theme';
import type { MediaAttachment } from '@/types';

type Props = {
  items: MediaAttachment[];
  onRemove: (id: string) => void;
};

export function MediaPreview({ items, onRemove }: Props) {
  if (!items.length) return null;

  return (
    <View style={styles.row}>
      {items.map((item) => (
        <View key={item.id} style={styles.item}>
          {item.type === 'image' ? (
            <Image source={{ uri: item.uri }} style={styles.image} />
          ) : (
            <View style={styles.placeholder}>
              {item.type === 'video' ? (
                <AppIcon name="video" size={22} color={colors.primary[500]} />
              ) : (
                <AppIcon name="pdf" size={22} color={colors.primary[500]} />
              )}
              <AppText variant="caption" numberOfLines={1}>
                {item.name || item.type}
              </AppText>
            </View>
          )}
          <Pressable
            style={styles.remove}
            onPress={() => onRemove(item.id)}
            hitSlop={8}
          >
            <AppIcon name="close" size={14} color={colors.white} />
          </Pressable>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  item: {
    width: 88,
    height: 88,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.primary[50],
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
    gap: spacing.xs,
  },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
