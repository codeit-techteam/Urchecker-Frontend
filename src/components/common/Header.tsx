import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { AppIcon } from '@/components/icons';
import { AppText } from './Text';
import { colors, spacing } from '@/theme';
import { goBackOrReplace } from '@/utils/navigation';

type Props = {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  right?: React.ReactNode;
  onBack?: () => void;
  fallbackHref?: Href;
};

export function Header({
  title,
  subtitle,
  showBack = true,
  right,
  onBack,
  fallbackHref = '/(tabs)/home',
}: Props) {
  const router = useRouter();

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        {showBack ? (
          <Pressable
            accessibilityRole="button"
            onPress={onBack || (() => goBackOrReplace(router, fallbackHref))}
            style={styles.back}
            hitSlop={12}
          >
            <AppIcon name="chevronLeft" size={24} color={colors.text.primary} />
          </Pressable>
        ) : null}
        <View style={styles.titles}>
          <AppText variant="h3">{title}</AppText>
          {subtitle ? (
            <AppText variant="caption" muted>
              {subtitle}
            </AppText>
          ) : null}
        </View>
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.sm,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  titles: {
    flex: 1,
  },
});
