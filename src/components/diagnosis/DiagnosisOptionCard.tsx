import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Check } from 'lucide-react-native';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  selected: boolean;
  onPress: () => void;
  style?: ViewStyle;
};

export function DiagnosisOptionCard({
  title,
  subtitle,
  icon,
  selected,
  onPress,
  style,
}: Props) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [pressed && styles.pressed, style]}
    >
      <View style={[styles.card, selected ? styles.cardSelected : styles.cardIdle]}>
        <View style={[styles.iconWrap, selected ? styles.iconSelected : styles.iconIdle]}>
          {icon}
        </View>
        <View style={styles.textWrap}>
          <Text style={[styles.title, selected ? styles.titleSelected : styles.titleIdle]}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, selected ? styles.subtitleSelected : styles.subtitleIdle]}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {selected ? (
          <View style={styles.check}>
            <Check color={colors.white} size={16} strokeWidth={3} />
          </View>
        ) : (
          <View style={styles.checkPlaceholder} />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.92 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.card,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 2,
  },
  cardSelected: {
    backgroundColor: colors.white,
    borderColor: colors.brand.navy,
    borderBottomWidth: 3,
  },
  cardIdle: {
    backgroundColor: colors.transparent,
    borderColor: 'rgba(255,255,255,0.75)',
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSelected: {
    backgroundColor: colors.brand.light,
  },
  iconIdle: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  textWrap: { flex: 1 },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  titleSelected: { color: colors.brand.navy },
  titleIdle: { color: colors.white },
  subtitle: {
    marginTop: 4,
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  subtitleSelected: { color: colors.text.secondary },
  subtitleIdle: { color: 'rgba(255,255,255,0.85)' },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.brand.electric,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkPlaceholder: { width: 28, height: 28 },
});