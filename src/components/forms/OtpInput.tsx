import React, { useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import { APP_CONFIG } from '@/constants/config';

type Props = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: boolean;
  autoFocus?: boolean;
};

type InputRef = {
  focus: () => void;
};

export function OtpInput({
  value,
  onChange,
  length = APP_CONFIG.otpLength,
  error,
  autoFocus = true,
}: Props) {
  const inputRef = useRef<InputRef | null>(null);
  const [focused, setFocused] = useState(false);
  const digits = value.padEnd(length, ' ').slice(0, length).split('');
  const activeIndex = Math.min(value.length, length - 1);

  useEffect(() => {
    if (!autoFocus) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 250);
    return () => clearTimeout(timer);
  }, [autoFocus]);

  const handleChange = (text: string) => {
    onChange(text.replace(/\D/g, '').slice(0, length));
  };

  const focusInput = () => {
    inputRef.current?.focus();
  };

  return (
    <Pressable
      onPress={focusInput}
      accessibilityRole="none"
      style={styles.wrap}
    >
      <View style={styles.row} pointerEvents="none">
        {digits.map((digit, index) => {
          const isActive =
            focused && index === activeIndex && value.length < length;
          return (
            <View
              key={index}
              style={[
                styles.box,
                error && styles.error,
                isActive && styles.boxActive,
              ]}
            >
              <Text style={styles.digit}>{digit.trim()}</Text>
              {isActive && !digit.trim() ? <View style={styles.caret} /> : null}
            </View>
          );
        })}
      </View>

      <TextInput
        ref={(el) => {
          inputRef.current = el as InputRef | null;
        }}
        value={value}
        onChangeText={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        inputMode="numeric"
        maxLength={length}
        autoFocus={autoFocus}
        autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
        textContentType="oneTimeCode"
        importantForAutofill="yes"
        caretHidden
        showSoftInputOnFocus
        autoCorrect={false}
        autoCapitalize="none"
        spellCheck={false}
        contextMenuHidden={false}
        accessibilityLabel="One-time password"
        style={styles.hiddenInput}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
  },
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: {
    borderColor: colors.brand.electric,
    shadowColor: colors.brand.navy,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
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
  hiddenInput: {
    ...StyleSheet.absoluteFill,
    opacity: 0.02,
    color: 'transparent',
    backgroundColor: 'transparent',
    fontSize: 1,
  },
});
