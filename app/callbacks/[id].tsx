import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlueStackHeader } from '@/components/common/BlueStackHeader';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { SecondaryButton } from '@/components/buttons/SecondaryButton';
import { topicLabel } from '@/services/ask/callback.service';
import { useCallbackStore } from '@/store';
import { formatPhoneDisplay } from '@/utils/format';
import { colors, fontFamilies, radius, spacing } from '@/theme';

export default function CallbackDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const callbacks = useCallbackStore((s) => s.callbacks);

  const booking = useMemo(
    () => callbacks.find((c) => c.id === id),
    [callbacks, id],
  );

  if (!booking) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.scroll}>
          <BlueStackHeader title="Callback details" fallbackHref="/(tabs)/ask" />
          <WhiteCard bordered>
            <Text style={styles.missing}>Callback not found.</Text>
          </WhiteCard>
          <PrimaryButton
            title="Back to Ask"
            onPress={() => router.replace('/(tabs)/ask')}
            style={styles.btn}
          />
        </View>
      </SafeAreaView>
    );
  }

  const status =
    String(booking.status).toUpperCase() === 'BOOKED' || booking.status === 'booked'
      ? 'Booked'
      : String(booking.status).replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <BlueStackHeader title="Callback details" fallbackHref="/(tabs)/ask" />

        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{status}</Text>
          </View>
        </View>

        <WhiteCard bordered style={styles.card}>
          <Row label="Reference" value={booking.referenceId ?? booking.id} />
          <Row
            label="Engineer"
            value={booking.engineerName ?? 'Assigned after confirmation'}
          />
          <Row label="Topic" value={booking.topicLabel ?? topicLabel(booking.topic)} />
          <Row label="Question" value={booking.question} />
          <Row label="When" value={booking.slot} />
          <Row
            label="Contact"
            value={formatPhoneDisplay(booking.contactNumber || booking.mobile)}
            last
          />
        </WhiteCard>

        <PrimaryButton
          title="Back to Ask"
          onPress={() => router.replace('/(tabs)/ask')}
          style={styles.btn}
        />
        <SecondaryButton title="Book another callback" onPress={() => router.push('/callbacks/book')} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.brand.electric },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  badgeRow: { alignItems: 'flex-start', marginBottom: spacing.md },
  badge: {
    backgroundColor: colors.brand.electric,
    borderWidth: 1.5,
    borderColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  badgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.white,
    letterSpacing: 0.4,
  },
  card: { marginBottom: spacing['2xl'] },
  row: { paddingVertical: spacing.sm },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  rowLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: 11,
    color: colors.text.secondary,
    marginBottom: 2,
  },
  rowValue: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.brand.navy,
  },
  missing: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.text.secondary,
  },
  btn: { marginBottom: spacing.md, marginTop: spacing.lg },
});
