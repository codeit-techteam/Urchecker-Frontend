import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppIcon } from '@/components/icons';
import { BlueScreen } from '@/components/common/BlueScreen';
import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { WhiteCard } from '@/components/cards/WhiteCard';
import { MrCheckerMessage } from '@/components/mr-checker/MrCheckerMessage';
import { QuoteAcceptanceDialog } from '@/components/quote/QuoteAcceptanceDialog';
import { useRequestStore } from '@/store';
import { quoteService } from '@/services/quote/quote.service';
import { ENV } from '@/constants/config';
import { formatCurrencyINR } from '@/utils/format';
import { formatQuoteValidUntil } from '@/utils/requestUi';
import { goBackOrReplace } from '@/utils/navigation';
import { colors, fontFamilies, radius, spacing } from '@/theme';

export default function RequestQuoteScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const request = useRequestStore((s) => (id ? s.getById(id) : undefined));
  const acceptQuote = useRequestStore((s) => s.acceptQuote);
  const attachQuote = useRequestStore((s) => s.attachQuote);
  const isSubmitting = useRequestStore((s) => s.isSubmitting);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const quote = useMemo(() => {
    if (!request) return null;
    if (request.quote) return request.quote;
    if (ENV.useMockApi) {
      return quoteService.buildQuoteForRequest(request);
    }
    return null;
  }, [request]);

  useEffect(() => {
    if (request && !request.quote && quote && id && ENV.useMockApi) {
      attachQuote(id, quote);
    }
    // Attach generated quote once when opening a request that has none yet.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally keyed by id + missing quote
  }, [id, request?.id, request?.quote?.id]);

  const onAcceptConfirm = async () => {
    if (!id) return;
    const ok = await acceptQuote(id);
    setConfirmOpen(false);
    if (ok) {
      Alert.alert('Quote accepted', 'Our team will call you to fix the visit date.', [
        { text: 'OK', onPress: () => router.replace(`/requests/${id}`) },
      ]);
    }
  };

  if (!request) {
    return (
      <BlueScreen>
        <Text style={styles.missing}>Request not found.</Text>
        <PrimaryButton title="Back" onPress={() => goBackOrReplace(router, '/(tabs)/requests')} />
      </BlueScreen>
    );
  }

  if (!quote) {
    return (
      <BlueScreen>
        <Text style={styles.missing}>Your quote is not ready yet. We will notify you when it is sent.</Text>
        <PrimaryButton title="Back to request" onPress={() => router.replace(`/requests/${request.id}`)} />
      </BlueScreen>
    );
  }

  const alreadyAccepted =
    quote.status === 'accepted' || request.status === 'quote_accepted';

  return (
    <BlueScreen contentStyle={styles.content}>
      <View style={styles.header}>
        <Pressable onPress={() => goBackOrReplace(router, id ? `/requests/${id}` : '/(tabs)/requests')} style={styles.backBtn}>
          <AppIcon name="chevronLeft" color={colors.white} size={22} />
        </Pressable>
        <Text style={styles.headerId}>{quote.id}</Text>
        <View style={styles.validPill}>
          <Text style={styles.validText}>Valid till {formatQuoteValidUntil(quote.validUntil)}</Text>
        </View>
      </View>

      <Text style={styles.title}>Mr. Checker&apos;s quote</Text>
      {ENV.useMockApi ? (
        <Text style={styles.mockNote}>
          Development sample quote — not a live commercial offer.
        </Text>
      ) : null}

      <MrCheckerMessage
        message="No surprises! Everything is included in one quote."
        expression="explaining"
        characterSize={78}
        style={styles.mascot}
      />

      <WhiteCard bordered style={styles.card}>
        <Text style={styles.breakdownTitle}>Breakdown</Text>
        {quote.items.map((item) => (
          <View key={item.id} style={styles.lineRow}>
            <Text style={styles.lineLabel}>{item.label}</Text>
            <Text style={styles.lineAmount}>{formatCurrencyINR(item.amount)}</Text>
          </View>
        ))}
        <View style={styles.subtotalRow}>
          <Text style={styles.subtotalLabel}>
            Subtotal {formatCurrencyINR(quote.subtotal)} · GST {quote.gstPercent}%
          </Text>
          <Text style={styles.subtotalAmount}>{formatCurrencyINR(quote.gstAmount)}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalAmount}>{formatCurrencyINR(quote.total)}</Text>
        </View>
      </WhiteCard>

      <View style={styles.emailNote}>
        <AppIcon name="mail" color={colors.white} size={16} />
        <Text style={styles.emailNoteText}>
          {quote.emailSent
            ? 'A copy of this quote was sent to your email.'
            : 'A copy of this quote will also be emailed once notifications are connected.'}
        </Text>
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          title="Ask a question"
          variant="outline"
          style={styles.action}
          onPress={() => router.push('/(tabs)/ask')}
        />
        <PrimaryButton
          title={alreadyAccepted ? 'Accepted' : 'Accept quote'}
          style={styles.action}
          disabled={alreadyAccepted}
          onPress={() => setConfirmOpen(true)}
        />
      </View>
      <Text style={styles.footer}>Our team will call you to fix the visit date.</Text>

      <QuoteAcceptanceDialog
        visible={confirmOpen}
        quote={quote}
        loading={isSubmitting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={onAcceptConfirm}
      />
    </BlueScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerId: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.white,
  },
  validPill: {
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    maxWidth: 130,
  },
  validText: {
    fontFamily: fontFamilies.bold,
    fontSize: 9,
    color: colors.brand.electric,
    textAlign: 'center',
  },
  mockNote: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.brand.yellow,
    marginBottom: spacing.md,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: 22,
    color: colors.white,
    marginBottom: spacing.md,
  },
  mascot: {
    marginBottom: spacing.lg,
  },
  card: {
    marginBottom: spacing.md,
  },
  breakdownTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: 11,
    color: colors.brand.electric,
    letterSpacing: 0.4,
    marginBottom: spacing.md,
  },
  lineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  lineLabel: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    color: colors.brand.navy,
  },
  lineAmount: {
    fontFamily: fontFamilies.bold,
    fontSize: 14,
    color: colors.brand.navy,
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  subtotalLabel: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.text.secondary,
  },
  subtotalAmount: {
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    color: colors.brand.navy,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 2,
    borderTopColor: colors.brand.navy,
  },
  totalLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    color: colors.brand.navy,
  },
  totalAmount: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 26,
    color: colors.brand.electric,
  },
  emailNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  emailNoteText: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    color: colors.white,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  action: {
    flex: 1,
    minHeight: 52,
  },
  footer: {
    textAlign: 'center',
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    color: colors.text.onBlueMuted,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  missing: {
    color: colors.white,
    fontFamily: fontFamilies.medium,
    marginBottom: spacing.lg,
  },
});
