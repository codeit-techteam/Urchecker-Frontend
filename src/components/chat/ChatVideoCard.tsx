import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Play } from 'lucide-react-native';
import { colors, fontFamilies, radius, spacing } from '@/theme';

type Props = {
  title: string;
  durationLabel: string;
  lessonId?: string;
};

export function ChatVideoCard({ title, durationLabel, lessonId }: Props) {
  const router = useRouter();

  const onPress = () => {
    if (lessonId) {
      router.push({ pathname: '/lessons/[id]', params: { id: lessonId } });
      return;
    }
    Alert.alert(
      'Lesson unavailable',
      'This learning clip is not configured yet. Open University to browse lessons.',
    );
  };

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.play}>
        <Play size={14} color={colors.brand.electric} fill={colors.brand.electric} />
      </View>
      <Text style={styles.text}>
        {title} · {durationLabel}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.sm,
    backgroundColor: colors.brand.light,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  play: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    fontFamily: fontFamilies.semibold,
    fontSize: 12,
    color: colors.brand.electric,
    textTransform: 'uppercase',
  },
  pressed: { opacity: 0.88 },
});
