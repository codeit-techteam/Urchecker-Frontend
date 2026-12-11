import { create } from 'zustand';
import type { ChatAttachment } from '@/types';

/**
 * Ephemeral Ask dashboard UI state (Screen 23 composer).
 * Conversations / callbacks are persisted in their own stores.
 */
type AskState = {
  draftQuestion: string;
  draftAttachments: ChatAttachment[];
  voiceUnavailableMessage: string | null;
  setDraftQuestion: (value: string) => void;
  setDraftAttachments: (items: ChatAttachment[]) => void;
  addDraftAttachment: (item: ChatAttachment) => void;
  removeDraftAttachment: (id: string) => void;
  clearDraft: () => void;
  setVoiceUnavailableMessage: (msg: string | null) => void;
};

export const useAskStore = create<AskState>((set) => ({
  draftQuestion: '',
  draftAttachments: [],
  voiceUnavailableMessage: null,

  setDraftQuestion: (value) => set({ draftQuestion: value }),
  setDraftAttachments: (items) => set({ draftAttachments: items }),
  addDraftAttachment: (item) =>
    set((s) => ({ draftAttachments: [...s.draftAttachments, item] })),
  removeDraftAttachment: (id) =>
    set((s) => ({
      draftAttachments: s.draftAttachments.filter((a) => a.id !== id),
    })),
  clearDraft: () =>
    set({ draftQuestion: '', draftAttachments: [], voiceUnavailableMessage: null }),
  setVoiceUnavailableMessage: (msg) => set({ voiceUnavailableMessage: msg }),
}));
