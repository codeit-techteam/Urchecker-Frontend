import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/icons';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { SecondaryButton } from '@/components/buttons/SecondaryButton';
import { topicLabel } from '@/services/ask/callback.service';
import { formatPhoneDisplay } from '@/utils/format';
import type { CallbackBooking } from '@/types';
import { colors, fontFamilies, spacing } from '@/theme';

type Props = {
  booking: CallbackBooking;
  onBackToAsk: () => void;
  onViewCallback: () => void;
};

export function CallbackConfirmation({ booking, onBackToAsk, onViewCallback }: Props) {
  const phone = booking.contactNumber || booking.mobile;

  return (
    <View style={styles.wrap}>
      <View style={styles.iconWrap}>
        <AppIcon name="checkCircle" size={48} state="success" strokeWidth={2.2} />
      </View>
      <Text style={styles.title}>Callback booked</Text>
      <Text style={styles.message}>
        Your callback request has been recorded. Our engineering team will contact you
        during the selected time slot.
      </Text>

      <WhiteCard bordered style={styles.card}>
        <Row label="Reference" value={booking.referenceId ?? booking.id} />
        <Row label="Topic" value={booking.topicLabel ?? topicLabel(booking.topic)} />
        <Row label="Question" value={booking.question} />
        <Row label="When" value={booking.slot} />
        <Row label="Contact" value={formatPhoneDisplay(phone)} />
        <Row label="Status" value="Booked" last />
      </WhiteCard>

      <PrimaryButton title="Back to Ask" onPress={onBackToAsk} style={styles.btn} />
      <SecondaryButton title="View my callback" onPress={onViewCallback} />
    </View>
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
  wrap: { paddingBottom: spacing['2xl'] },
  iconWrap: { alignItems: 'center', marginBottom: spacing.md },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 22,
    color: colors.white,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  message: {
    fontFamily: fontFamilies.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text.onBlueMuted,
    textAlign: 'center',
    marginBottom: spacing['2xl'],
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
  btn: { marginBottom: spacing.md },
});
