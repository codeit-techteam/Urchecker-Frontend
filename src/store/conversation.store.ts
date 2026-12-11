import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getSafeStorage } from '@/utils/safeStorage';
import { aiChatService } from '@/services/ask/ai-chat.service';
import { MOCK_AI_DISCLAIMER } from '@/services/ask/ai-chat.mock';
import { MOCK_SEED_CONVERSATIONS } from '@/services/ask/ask.mock';
import {
  ConversationStatus,
  MessageRole,
  type ChatAttachment,
  type ChatMessage,
  type Conversation,
} from '@/types';

type ConversationState = {
  conversations: Conversation[];
  activeConversationId: string | null;
  isSending: boolean;
  isTyping: boolean;
  sendError: string | null;
  pendingAttachments: ChatAttachment[];
  disclaimer: string;
  setActiveConversation: (id: string | null) => void;
  getActiveConversation: () => Conversation | null;
  getActiveMessages: () => ChatMessage[];
  startNewConversation: () => void;
  setPendingAttachments: (items: ChatAttachment[]) => void;
  addPendingAttachment: (item: ChatAttachment) => void;
  removePendingAttachment: (id: string) => void;
  clearPendingAttachments: () => void;
  sendMessage: (text: string, attachments?: ChatAttachment[]) => Promise<void>;
  clearSendError: () => void;
};

function sortByUpdated(items: Conversation[]): Conversation[] {
  return [...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export const useConversationStore = create<ConversationState>()(
  persist(
    (set, get) => {
      aiChatService.hydrateConversations(MOCK_SEED_CONVERSATIONS);

      return {
        conversations: MOCK_SEED_CONVERSATIONS,
        activeConversationId: null,
        isSending: false,
        isTyping: false,
        sendError: null,
        pendingAttachments: [],
        disclaimer: MOCK_AI_DISCLAIMER,

        setActiveConversation: (id) => set({ activeConversationId: id, sendError: null }),

        getActiveConversation: () => {
          const { conversations, activeConversationId } = get();
          if (!activeConversationId) return null;
          return conversations.find((c) => c.id === activeConversationId) ?? null;
        },

        getActiveMessages: () => get().getActiveConversation()?.messages ?? [],

        startNewConversation: () =>
          set({
            activeConversationId: null,
            pendingAttachments: [],
            sendError: null,
          }),

        setPendingAttachments: (items) => set({ pendingAttachments: items }),

        addPendingAttachment: (item) =>
          set((s) => ({ pendingAttachments: [...s.pendingAttachments, item] })),

        removePendingAttachment: (id) =>
          set((s) => ({
            pendingAttachments: s.pendingAttachments.filter((a) => a.id !== id),
          })),

        clearPendingAttachments: () => set({ pendingAttachments: [] }),

        clearSendError: () => set({ sendError: null }),

        sendMessage: async (text, attachments) => {
          const trimmed = text.trim();
          const pending = attachments ?? get().pendingAttachments;
          if ((!trimmed && pending.length === 0) || get().isSending) return;

          set({ isSending: true, isTyping: true, sendError: null });
          try {
            const result = await aiChatService.sendMessage({
              conversationId: get().activeConversationId,
              message: trimmed || 'Please review the attached photo.',
              attachments: pending.length ? pending : undefined,
            });

            set((s) => {
              const others = s.conversations.filter((c) => c.id !== result.conversationId);
              return {
                conversations: sortByUpdated([result.conversation, ...others]),
                activeConversationId: result.conversationId,
                pendingAttachments: [],
                isSending: false,
                isTyping: false,
              };
            });
          } catch (e) {
            const failed: ChatMessage = {
              id: `failed_${Date.now()}`,
              conversationId: get().activeConversationId ?? 'local',
              role: MessageRole.USER,
              content: trimmed,
              text: trimmed,
              attachments: pending,
              createdAt: new Date().toISOString(),
            };
            // Keep optimistic UX light: surface error without inventing AI success
            set((s) => {
              const activeId = s.activeConversationId;
              if (!activeId) {
                return {
                  isSending: false,
                  isTyping: false,
                  sendError:
                    e instanceof Error ? e.message : 'Could not send message. Try again.',
                };
              }
              const updated = s.conversations.map((c) =>
                c.id === activeId
                  ? {
                      ...c,
                      messages: [...c.messages, failed],
                      status: ConversationStatus.ACTIVE,
                    }
                  : c,
              );
              return {
                conversations: updated,
                isSending: false,
                isTyping: false,
                sendError:
                  e instanceof Error ? e.message : 'Could not send message. Try again.',
              };
            });
          }
        },
      };
    },
    {
      name: 'urchecker-conversations',
      storage: createJSONStorage(() => getSafeStorage()),
      partialize: (s) => ({
        conversations: s.conversations,
        activeConversationId: s.activeConversationId,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.conversations?.length) {
          aiChatService.hydrateConversations(state.conversations);
        }
      },
    },
  ),
);
