import React from 'react';
import {
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
  Pressable,
} from 'react-native';
import { AppText } from '@/components/common/Text';
import { colors, radius, spacing, typography } from '@/theme';

type Props = TextInputProps & {
  label?: string;
  error?: string;
  hint?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  onRightPress?: () => void;
};

export function TextField({
  label,
  error,
  hint,
  left,
  right,
  onRightPress,
  style,
  ...rest
}: Props) {
  return (
    <View style={styles.wrap}>
      {label ? (
        <AppText variant="label" style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <View style={[styles.inputRow, error ? styles.inputError : null]}>
        {left}
        <TextInput
          placeholderTextColor={colors.text.muted}
          style={[styles.input, style]}
          {...rest}
        />
        {right ? (
          <Pressable onPress={onRightPress} disabled={!onRightPress}>
            {right}
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText variant="caption" style={styles.error}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" muted>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  label: {
    color: colors.text.secondary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    borderRadius: radius.input,
    paddingHorizontal: spacing.lg,
    minHeight: 52,
  },
  inputError: {
    borderColor: colors.status.error,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text.primary,
    paddingVertical: spacing.md,
  },
  error: {
    color: colors.status.error,
  },
});
