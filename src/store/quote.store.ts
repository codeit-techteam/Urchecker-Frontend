import { create } from 'zustand';
import { useRequestStore } from '@/store/request.store';
import type { Quote } from '@/types';

/**
 * Lightweight quote UI helpers. Quote records live on ServiceRequest
 * inside request.store — this store tracks acceptance UI state only.
 */
type QuoteState = {
  acceptingRequestId: string | null;
  lastAcceptedQuote: Quote | null;
  error: string | null;
  beginAccept: (requestId: string) => void;
  cancelAccept: () => void;
  confirmAccept: () => Promise<boolean>;
  clearError: () => void;
};

export const useQuoteStore = create<QuoteState>((set, get) => ({
  acceptingRequestId: null,
  lastAcceptedQuote: null,
  error: null,

  beginAccept: (requestId) => set({ acceptingRequestId: requestId, error: null }),
  cancelAccept: () => set({ acceptingRequestId: null }),
  clearError: () => set({ error: null }),

  confirmAccept: async () => {
    const requestId = get().acceptingRequestId;
    if (!requestId) return false;
    const ok = await useRequestStore.getState().acceptQuote(requestId);
    if (!ok) {
      set({ error: useRequestStore.getState().lastError });
      return false;
    }
    const request = useRequestStore.getState().getById(requestId);
    set({
      acceptingRequestId: null,
      lastAcceptedQuote: request?.quote ?? null,
      error: null,
    });
    return true;
  },
}));
