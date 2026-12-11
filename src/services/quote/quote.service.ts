import { delay } from '@/utils/delay';
import type { Quote, QuoteLineItem, ServiceRequest } from '@/types';

const GST_RATE = 18;

export function calculateQuoteTotals(
  items: QuoteLineItem[],
  gstPercent = GST_RATE,
): Pick<Quote, 'subtotal' | 'gstPercent' | 'gstAmount' | 'total'> {
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const gstAmount = Math.round((subtotal * gstPercent) / 100);
  return {
    subtotal,
    gstPercent,
    gstAmount,
    total: subtotal + gstAmount,
  };
}

function defaultLineItems(checkType: string): QuoteLineItem[] {
  if (checkType === 'design_safe') {
    return [
      { id: '1', label: '3. Design safety review', amount: 7500 },
      { id: '2', label: 'Results explained simply', amount: 1000 },
      { id: '3', label: 'Travel and site charges', amount: 1200 },
    ];
  }
  if (checkType === 'verify_report' || checkType === 'explain_report') {
    return [
      { id: '1', label: 'Report review by engineer', amount: 2500 },
      { id: '2', label: 'Plain-language explanation', amount: 1000 },
      { id: '3', label: 'Follow-up call', amount: 0 },
    ];
  }
  // Default soil / under-plot wireframe sample values — illustrative only.
  return [
    { id: '1', label: '1. Soil test (on-site check)', amount: 6500 },
    { id: '2', label: 'Results explained simply', amount: 1000 },
    { id: '3', label: 'Travel and site charges', amount: 1000 },
  ];
}

export function buildQuoteForRequest(request: ServiceRequest, quoteId?: string): Quote {
  const items = defaultLineItems(request.checkType);
  const totals = calculateQuoteTotals(items);
  const validUntil = new Date();
  validUntil.setDate(validUntil.getDate() + 7);

  return {
    id: quoteId ?? `UCQ-${Math.floor(1000 + Math.random() * 9000)}`,
    requestId: request.id,
    validUntil: validUntil.toISOString(),
    items,
    ...totals,
    currency: 'INR',
    emailSent: false,
    status: 'sent',
  };
}

/**
 * Frontend mock quote service. Ready for Node/Express/Supabase swap.
 */
export const quoteService = {
  async getQuoteByRequestId(
    requestId: string,
    request?: ServiceRequest,
  ): Promise<Quote | null> {
    await delay(200);
    if (request?.quote) return request.quote;
    if (!request) return null;
    return buildQuoteForRequest(request);
  },

  async acceptQuote(quote: Quote): Promise<Quote> {
    await delay(300);
    return {
      ...quote,
      status: 'accepted',
    };
  },

  calculateTotals: calculateQuoteTotals,
  buildQuoteForRequest,
};
