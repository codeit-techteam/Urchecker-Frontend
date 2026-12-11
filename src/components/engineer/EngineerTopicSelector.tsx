import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TOPIC_OPTIONS } from '@/services/ask/callback.service';
import { CallbackTopic } from '@/types';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  value: CallbackTopic | null;
  onChange: (topic: CallbackTopic) => void;
};

export function EngineerTopicSelector({ value, onChange }: Props) {
  return (
    <View style={styles.chips}>
      {TOPIC_OPTIONS.map((item) => {
        const active = value === item.topic;
        return (
          <Pressable
            key={item.topic}
            onPress={() => onChange(item.topic)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    borderWidth: 1.5,
    borderColor: colors.brand.electric,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
  },
  chipActive: { backgroundColor: colors.brand.electric },
  chipText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.brand.electric,
  },
  chipTextActive: { color: colors.white },
});
