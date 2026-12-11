import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Delete } from 'lucide-react-native';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  style?: ViewStyle;
};

const ROWS: Array<Array<string | 'backspace' | 'blank'>> = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['blank', '0', 'backspace'],
];

export function NumericKeypad({ onDigit, onBackspace, style }: Props) {
  return (
    <View style={[styles.wrap, style]}>
      {ROWS.map((row, rowIndex) => (
        <View key={`row-${rowIndex}`} style={styles.row}>
          {row.map((key, keyIndex) => {
            if (key === 'blank') {
              return <View key={`blank-${keyIndex}`} style={styles.keyPlaceholder} />;
            }
            if (key === 'backspace') {
              return (
                <Pressable
                  key="backspace"
                  accessibilityRole="button"
                  accessibilityLabel="Delete"
                  onPress={onBackspace}
                  style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}
                >
                  <Delete color={colors.brand.navy} size={22} />
                </Pressable>
              );
            }
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={`Digit ${key}`}
                onPress={() => onDigit(key)}
                style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}
              >
                <Text style={styles.keyText}>{key}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  key: {
    flex: 1,
    minHeight: 52,
    borderRadius: radius.md,
    backgroundColor: colors.brand.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyPlaceholder: {
    flex: 1,
    minHeight: 52,
  },
  keyPressed: {
    backgroundColor: colors.primary[100],
    transform: [{ scale: 0.97 }],
  },
  keyText: {
    fontFamily: fontFamilies.bold,
    fontSize: 22,
    color: colors.brand.navy,
  },
});
