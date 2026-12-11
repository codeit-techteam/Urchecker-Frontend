import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { formatCurrencyINR } from '@/utils/format';
import { formatQuoteValidUntil } from '@/utils/requestUi';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import type { Quote } from '@/types';

type Props = {
  visible: boolean;
  quote: Quote;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function QuoteAcceptanceDialog({
  visible,
  quote,
  loading,
  onCancel,
  onConfirm,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.overlay} onPress={onCancel}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.title}>ACCEPT THIS QUOTE?</Text>
          <Text style={styles.body}>
            Are you sure you want to accept this quote? Our team will call you to fix the visit
            date.
          </Text>
          <View style={styles.row}>
            <Text style={styles.label}>Total</Text>
            <Text style={styles.value}>{formatCurrencyINR(quote.total)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Valid till</Text>
            <Text style={styles.value}>{formatQuoteValidUntil(quote.validUntil)}</Text>
          </View>
          <Text style={styles.terms}>
            By accepting, you acknowledge these illustrative frontend demo terms. No payment is
            charged in this phase.
          </Text>
          <View style={styles.actions}>
            <PrimaryButton
              title="CANCEL"
              variant="blue"
              onPress={onCancel}
              style={styles.btn}
            />
            <PrimaryButton
              title="CONFIRM"
              onPress={onConfirm}
              loading={loading}
              style={styles.btn}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    borderWidth: 2,
    borderColor: colors.brand.navy,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    color: colors.brand.navy,
    textTransform: 'uppercase',
  },
  body: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.text.secondary,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.text.secondary,
  },
  value: {
    fontFamily: fontFamilies.bold,
    fontSize: 16,
    color: colors.brand.electric,
  },
  terms: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  btn: {
    flex: 1,
    minHeight: 48,
  },
});
