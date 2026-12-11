import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getSafeStorage } from '@/utils/safeStorage';
import {
  callbackService,
  parseTopic,
  type CreateCallbackInput,
} from '@/services/ask/callback.service';
import { MOCK_SEED_CALLBACKS } from '@/services/ask/ask.mock';
import {
  CallbackStatus,
  CallbackTopic,
  type CallbackBooking,
  type CallbackTimeSlot,
  type ChatAttachment,
} from '@/types';

type CallbackFormState = {
  topic: CallbackTopic | null;
  question: string;
  selectedSlotId: string | null;
  selectedSlotLabel: string | null;
  attachments: ChatAttachment[];
  contactNumber: string;
  sourceConversationId: string | null;
};

type CallbackState = CallbackFormState & {
  callbacks: CallbackBooking[];
  availableSlots: CallbackTimeSlot[];
  isLoadingSlots: boolean;
  isBooking: boolean;
  bookError: string | null;
  lastBookedId: string | null;
  hydrateFromChat: (input: {
    question?: string;
    attachments?: ChatAttachment[];
    conversationId?: string;
    topicHint?: string;
  }) => void;
  setTopic: (topic: CallbackTopic) => void;
  setQuestion: (question: string) => void;
  setSlot: (slot: CallbackTimeSlot) => void;
  setContactNumber: (phone: string) => void;
  addAttachment: (item: ChatAttachment) => void;
  removeAttachment: (id: string) => void;
  clearAttachments: () => void;
  resetForm: () => void;
  loadSlots: () => Promise<void>;
  bookCallback: (customerId?: string) => Promise<CallbackBooking | null>;
  getCallbackById: (id: string) => CallbackBooking | undefined;
  clearBookError: () => void;
};

const emptyForm: CallbackFormState = {
  topic: CallbackTopic.CRACKS,
  question: '',
  selectedSlotId: null,
  selectedSlotLabel: null,
  attachments: [],
  contactNumber: '',
  sourceConversationId: null,
};

export const useCallbackStore = create<CallbackState>()(
  persist(
    (set, get) => {
      callbackService.hydrate(MOCK_SEED_CALLBACKS);

      return {
        ...emptyForm,
        callbacks: MOCK_SEED_CALLBACKS,
        availableSlots: [],
        isLoadingSlots: false,
        isBooking: false,
        bookError: null,
        lastBookedId: null,

        hydrateFromChat: ({ question, attachments, conversationId, topicHint }) => {
          set((s) => ({
            question: question?.trim() || s.question,
            attachments: attachments?.length ? attachments : s.attachments,
            sourceConversationId: conversationId ?? s.sourceConversationId,
            topic: topicHint ? parseTopic(topicHint) : s.topic,
          }));
        },

        setTopic: (topic) => set({ topic }),
        setQuestion: (question) => set({ question }),
        setSlot: (slot) =>
          set({
            selectedSlotId: slot.id,
            selectedSlotLabel: slot.label,
          }),
        setContactNumber: (phone) => set({ contactNumber: phone }),

        addAttachment: (item) =>
          set((s) => ({ attachments: [...s.attachments, item] })),

        removeAttachment: (id) =>
          set((s) => ({ attachments: s.attachments.filter((a) => a.id !== id) })),

        clearAttachments: () => set({ attachments: [] }),

        resetForm: () =>
          set({
            ...emptyForm,
            topic: CallbackTopic.CRACKS,
            bookError: null,
          }),

        clearBookError: () => set({ bookError: null }),

        loadSlots: async () => {
          set({ isLoadingSlots: true });
          try {
            const slots = await callbackService.getAvailableSlots();
            set((s) => {
              const preferred =
                slots.find((x) => x.id === 'tomorrow-10-12' && x.available) ||
                slots.find((x) => x.available) ||
                null;
              return {
                availableSlots: slots,
                isLoadingSlots: false,
                selectedSlotId: s.selectedSlotId ?? preferred?.id ?? null,
                selectedSlotLabel: s.selectedSlotLabel ?? preferred?.label ?? null,
              };
            });
          } catch (e) {
            set({
              isLoadingSlots: false,
              bookError: e instanceof Error ? e.message : 'Could not load time slots',
            });
          }
        },

        bookCallback: async (customerId) => {
          const state = get();
          if (!state.topic) {
            set({ bookError: 'Please select a topic.' });
            return null;
          }
          if (state.question.trim().length < 10) {
            set({ bookError: 'Tell us a bit more (at least 10 characters).' });
            return null;
          }
          if (state.question.trim().length > 1000) {
            set({ bookError: 'Please keep your question under 1000 characters.' });
            return null;
          }
          if (!state.selectedSlotId || !state.selectedSlotLabel) {
            set({ bookError: 'Please choose a callback time.' });
            return null;
          }
          const phone = state.contactNumber.replace(/\D/g, '').slice(-10);
          if (!/^[6-9]\d{9}$/.test(phone)) {
            set({ bookError: 'A valid contact number is required.' });
            return null;
          }

          const slot = state.availableSlots.find((x) => x.id === state.selectedSlotId);
          if (slot && !slot.available) {
            set({ bookError: 'That time slot is no longer available.' });
            return null;
          }

          set({ isBooking: true, bookError: null });
          try {
            const input: CreateCallbackInput = {
              customerId,
              topic: state.topic,
              question: state.question.trim(),
              preferredTimeSlotId: state.selectedSlotId,
              preferredTimeSlotLabel: state.selectedSlotLabel,
              preferredDate: slot?.startAt,
              contactNumber: phone,
              attachmentUrls: state.attachments.map((a) => a.uri).filter(Boolean) as string[],
              photoUri: state.attachments[0]?.uri,
              conversationId: state.sourceConversationId ?? undefined,
            };
            const booking = await callbackService.createCallback(input);
            set((s) => ({
              callbacks: [booking, ...s.callbacks.filter((c) => c.id !== booking.id)],
              isBooking: false,
              lastBookedId: booking.id,
            }));
            return booking;
          } catch (e) {
            set({
              isBooking: false,
              bookError: e instanceof Error ? e.message : 'Booking failed. Try again.',
            });
            return null;
          }
        },

        getCallbackById: (id) => get().callbacks.find((c) => c.id === id),
      };
    },
    {
      name: 'urchecker-callbacks',
      storage: createJSONStorage(() => getSafeStorage()),
      partialize: (s) => ({
        callbacks: s.callbacks,
        topic: s.topic,
        question: s.question,
        selectedSlotId: s.selectedSlotId,
        selectedSlotLabel: s.selectedSlotLabel,
        attachments: s.attachments,
        contactNumber: s.contactNumber,
        sourceConversationId: s.sourceConversationId,
        lastBookedId: s.lastBookedId,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.callbacks?.length) {
          callbackService.hydrate(state.callbacks);
        }
      },
    },
  ),
);

export function isCallbackBooked(status: CallbackBooking['status']): boolean {
  return status === CallbackStatus.BOOKED || status === 'booked';
}
