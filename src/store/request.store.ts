import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getSafeStorage } from '@/utils/safeStorage';
import { otpService } from '@/services/otp/otp.service';
import { quoteService } from '@/services/quote/quote.service';
import { requestService, type CreateRequestInput } from '@/services/request/request.service';
import type { PreferredTime, Quote, ServiceRequest } from '@/types';

export type DraftRequest = CreateRequestInput;

type RequestState = {
  requests: ServiceRequest[];
  draft: DraftRequest | null;
  pendingOtpMobile: string | null;
  otpRequestId: string | null;
  isSubmitting: boolean;
  isVerifying: boolean;
  lastError: string | null;
  setDraft: (draft: DraftRequest) => void;
  updateDraft: (patch: Partial<DraftRequest>) => void;
  clearDraft: () => void;
  setPendingOtpMobile: (mobile: string | null) => void;
  sendDraftOtp: () => Promise<boolean>;
  resendDraftOtp: () => Promise<boolean>;
  verifyAndSubmit: (otp: string) => Promise<ServiceRequest | null>;
  acceptQuote: (requestId: string) => Promise<boolean>;
  getById: (id: string) => ServiceRequest | undefined;
  updateStatus: (id: string, status: ServiceRequest['status'], extra?: Partial<ServiceRequest>) => void;
  attachQuote: (id: string, quote: Quote) => void;
  clearDemoRequests: () => void;
  clearError: () => void;
};

export const useRequestStore = create<RequestState>()(
  persist(
    (set, get) => ({
      requests: [],
      draft: null,
      pendingOtpMobile: null,
      otpRequestId: null,
      isSubmitting: false,
      isVerifying: false,
      lastError: null,

      setDraft: (draft) => set({ draft, lastError: null }),
      updateDraft: (patch) => {
        const draft = get().draft;
        if (!draft) return;
        set({ draft: { ...draft, ...patch } });
      },
      clearDraft: () => set({ draft: null }),
      setPendingOtpMobile: (mobile) => set({ pendingOtpMobile: mobile }),
      clearError: () => set({ lastError: null }),

      sendDraftOtp: async () => {
        const draft = get().draft;
        if (!draft) {
          set({ lastError: 'Fill the request form first.' });
          return false;
        }
        set({ isSubmitting: true, lastError: null });
        try {
          const result = await otpService.sendOtp(draft.mobile);
          set({
            pendingOtpMobile: draft.mobile,
            otpRequestId: result.requestId,
            isSubmitting: false,
          });
          return true;
        } catch (e) {
          set({
            isSubmitting: false,
            lastError: e instanceof Error ? e.message : 'Could not send OTP',
          });
          return false;
        }
      },

      resendDraftOtp: async () => {
        const mobile = get().pendingOtpMobile || get().draft?.mobile;
        if (!mobile) return false;
        set({ lastError: null });
        try {
          const result = await otpService.resendOtp(mobile);
          set({ otpRequestId: result.requestId });
          return true;
        } catch (e) {
          set({
            lastError: e instanceof Error ? e.message : 'Could not resend OTP',
          });
          return false;
        }
      },

      verifyAndSubmit: async (otp) => {
        const draft = get().draft;
        if (!draft) {
          set({ lastError: 'Your request details were lost. Please fill the form again.' });
          return null;
        }
        set({ isVerifying: true, lastError: null });
        try {
          const verify = await otpService.verifyOtp(otp);
          if (!verify.verified) {
            set({ isVerifying: false, lastError: verify.message });
            return null;
          }
          const created = await requestService.createRequest(draft);
          set((s) => ({
            requests: [created, ...s.requests.filter((r) => r.id !== created.id)],
            draft: null,
            pendingOtpMobile: null,
            otpRequestId: null,
            isVerifying: false,
          }));
          return created;
        } catch (e) {
          set({
            isVerifying: false,
            lastError: e instanceof Error ? e.message : 'Verification failed',
          });
          return null;
        }
      },

      acceptQuote: async (requestId) => {
        const request = get().getById(requestId);
        if (!request?.quote) return false;
        set({ isSubmitting: true, lastError: null });
        try {
          const accepted = await quoteService.acceptQuote(request.quote);
          const visitDate = new Date();
          visitDate.setDate(visitDate.getDate() + 7);
          set((s) => ({
            isSubmitting: false,
            requests: s.requests.map((r) =>
              r.id === requestId
                ? {
                    ...r,
                    quote: accepted,
                    status: 'quote_accepted',
                    visitDate: r.visitDate ?? visitDate.toISOString().slice(0, 10),
                    updatedAt: new Date().toISOString(),
                  }
                : r,
            ),
          }));
          return true;
        } catch (e) {
          set({
            isSubmitting: false,
            lastError: e instanceof Error ? e.message : 'Could not accept quote',
          });
          return false;
        }
      },

      getById: (id) => get().requests.find((r) => r.id === id),

      updateStatus: (id, status, extra) => {
        set((s) => ({
          requests: s.requests.map((r) =>
            r.id === id
              ? { ...r, status, ...extra, updatedAt: new Date().toISOString() }
              : r,
          ),
        }));
      },

      attachQuote: (id, quote) => {
        set((s) => ({
          requests: s.requests.map((r) =>
            r.id === id
              ? { ...r, quote, updatedAt: new Date().toISOString() }
              : r,
          ),
        }));
      },

      clearDemoRequests: () => {
        set((s) => ({
          requests: s.requests.filter((r) => !r.isDemo),
        }));
      },
    }),
    {
      name: 'urchecker-requests',
      storage: createJSONStorage(() => getSafeStorage()),
      version: 4,
      migrate: (persisted) => {
        const state = (persisted ?? {}) as {
          requests?: ServiceRequest[];
          draft?: unknown;
          pendingOtpMobile?: string | null;
        };
        return {
          ...state,
          requests: Array.isArray(state.requests) ? state.requests : [],
        };
      },
      partialize: (s) => ({
        requests: s.requests,
        draft: s.draft,
        pendingOtpMobile: s.pendingOtpMobile,
      }),
    },
  ),
);

export type { PreferredTime };
