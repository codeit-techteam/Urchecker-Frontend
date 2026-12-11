import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { CallbackTimeSlot } from '@/types';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  slots: CallbackTimeSlot[];
  selectedId: string | null;
  onSelect: (slot: CallbackTimeSlot) => void;
  contactDisplay: string;
  loading?: boolean;
};

export function CallbackTimeSelector({
  slots,
  selectedId,
  onSelect,
  contactDisplay,
  loading,
}: Props) {
  return (
    <View>
      <View style={styles.chips}>
        {slots.map((slot) => {
          const active = selectedId === slot.id;
          const disabled = !slot.available;
          return (
            <Pressable
              key={slot.id}
              disabled={disabled}
              onPress={() => onSelect(slot)}
              style={[
                styles.chip,
                active && styles.chipActive,
                disabled && styles.chipDisabled,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  active && styles.chipTextActive,
                  disabled && styles.chipTextDisabled,
                ]}
              >
                {slot.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {loading ? (
        <Text style={styles.phoneNote}>Loading available slots…</Text>
      ) : (
        <Text style={styles.phoneNote}>On {contactDisplay}</Text>
      )}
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
  chipDisabled: {
    borderColor: colors.border.default,
    opacity: 0.45,
  },
  chipText: {
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.brand.electric,
  },
  chipTextActive: { color: colors.white },
  chipTextDisabled: { color: colors.text.secondary },
  phoneNote: {
    marginTop: spacing.lg,
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    color: colors.text.secondary,
  },
});
