import React, { useRef } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fontFamilies, radius, spacing, typography } from '@/theme';
import { APP_CONFIG } from '@/constants/config';

type Props = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: boolean;
  /** When true, boxes are display-only (use with NumericKeypad). */
  readOnly?: boolean;
};

type InputRef = {
  focus: () => void;
};

export function OtpInput({
  value,
  onChange,
  length = APP_CONFIG.otpLength,
  error,
  readOnly = false,
}: Props) {
  const refs = useRef<Array<InputRef | null>>([]);
  const digits = value.padEnd(length, ' ').slice(0, length).split('');
  const activeIndex = Math.min(value.length, length - 1);

  const focusAt = (index: number) => {
    refs.current[index]?.focus();
  };

  const handleChange = (text: string, index: number) => {
    const cleaned = text.replace(/\D/g, '');
    if (!cleaned) {
      const next = value.split('');
      next[index] = '';
      onChange(next.join('').replace(/\s/g, ''));
      return;
    }

    const chars = cleaned.split('');
    const next = value.split('');
    chars.forEach((char, i) => {
      if (index + i < length) next[index + i] = char;
    });
    const joined = next.join('').slice(0, length);
    onChange(joined);
    focusAt(Math.min(index + chars.length, length - 1));
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !value[index] && index > 0) {
      focusAt(index - 1);
    }
  };

  if (readOnly) {
    return (
      <View style={styles.row}>
        {digits.map((digit, index) => (
          <View
            key={index}
            style={[
              styles.boxDisplay,
              error && styles.error,
              index === activeIndex && value.length < length && styles.boxActive,
            ]}
          >
            <Text style={styles.digit}>{digit.trim()}</Text>
            {index === activeIndex && value.length < length && !digit.trim() ? (
              <View style={styles.caret} />
            ) : null}
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={styles.row}>
      {digits.map((digit, index) => (
        <TextInput
          key={index}
          ref={(el) => {
            refs.current[index] = el as InputRef | null;
          }}
          value={digit.trim()}
          onChangeText={(t) => handleChange(t, index)}
          onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
          keyboardType="number-pad"
          maxLength={length}
          style={[styles.box, error && styles.error]}
          selectTextOnFocus
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  box: {
    flex: 1,
    height: 56,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border.default,
    backgroundColor: colors.white,
    textAlign: 'center',
    ...typography.h3,
    color: colors.text.primary,
  },
  boxDisplay: {
    flex: 1,
    height: 56,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border.default,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: {
    borderColor: colors.brand.electric,
  },
  digit: {
    fontFamily: fontFamilies.bold,
    fontSize: 22,
    color: colors.brand.navy,
  },
  caret: {
    position: 'absolute',
    width: 2,
    height: 22,
    backgroundColor: colors.brand.electric,
    borderRadius: 1,
  },
  error: {
    borderColor: colors.status.error,
  },
});
