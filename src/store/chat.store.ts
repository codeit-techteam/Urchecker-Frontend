/**
 * Compatibility facade for Section 5 Ask.
 * Prefer useConversationStore / useCallbackStore / useAskStore in new code.
 */
import { useCallbackStore } from './callback.store';
import { useConversationStore } from './conversation.store';
import type { CallbackBooking, ChatMessage, ConversationSummary } from '@/types';
import { CallbackStatus, ConversationStatus } from '@/types';

function relativeSubtitle(updatedAt: string, prefix: string): string {
  const diff = Date.now() - new Date(updatedAt).getTime();
  const hours = diff / (1000 * 60 * 60);
  if (hours < 1) return `${prefix} · Just now`;
  if (hours < 36) return `${prefix} · Yesterday`;
  return `${prefix} · ${new Date(updatedAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  })}`;
}

export function buildAskHistory(): ConversationSummary[] {
  const conversations = useConversationStore.getState().conversations;
  const callbacks = useCallbackStore.getState().callbacks;

  const chatItems: ConversationSummary[] = conversations.map((c) => ({
    id: c.id,
    title: c.title,
    subtitle: relativeSubtitle(c.updatedAt, 'Mr. Checker'),
    status:
      c.status === ConversationStatus.ANSWERED
        ? 'answered'
        : c.status === ConversationStatus.CLOSED
          ? 'answered'
          : 'pending',
    type: 'chat',
    updatedAt: c.updatedAt,
    conversationId: c.id,
  }));

  const callbackItems: ConversationSummary[] = callbacks.map((c) => ({
    id: `hist_${c.id}`,
    title: `Callback: ${c.engineerName ?? 'Engineer'}`,
    subtitle: c.slot,
    status:
      c.status === CallbackStatus.BOOKED || c.status === 'booked' ? 'booked' : 'pending',
    type: 'callback',
    updatedAt: c.updatedAt ?? c.createdAt,
    callbackId: c.id,
  }));

  return [...chatItems, ...callbackItems].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
}

/** Legacy hook shape used by older screens */
type LegacyChatState = {
  messages: ChatMessage[];
  conversations: ConversationSummary[];
  callbacks: CallbackBooking[];
  isTyping: boolean;
  sendMessage: (text: string, attachmentUri?: string) => Promise<void>;
  clearChat: () => void;
  bookCallback: (
    booking: Omit<CallbackBooking, 'id' | 'createdAt' | 'status'>,
  ) => CallbackBooking;
};

export function useChatStore(): LegacyChatState;
export function useChatStore<T>(selector: (s: LegacyChatState) => T): T;
export function useChatStore<T>(selector?: (s: LegacyChatState) => T): T | LegacyChatState {
  const conversations = useConversationStore((s) => s.conversations);
  const activeId = useConversationStore((s) => s.activeConversationId);
  const isTyping = useConversationStore((s) => s.isTyping);
  const send = useConversationStore((s) => s.sendMessage);
  const startNew = useConversationStore((s) => s.startNewConversation);
  const callbacks = useCallbackStore((s) => s.callbacks);

  const active = conversations.find((c) => c.id === activeId) ?? conversations[0];
  const messages = active?.messages ?? [];

  const history = buildAskHistory();

  const state: LegacyChatState = {
    messages,
    conversations: history,
    callbacks,
    isTyping,
    sendMessage: async (text, attachmentUri) => {
      await send(
        text,
        attachmentUri
          ? [{ id: `a_${Date.now()}`, type: 'image', uri: attachmentUri }]
          : undefined,
      );
    },
    clearChat: () => startNew(),
    bookCallback: (booking) => {
      const next: CallbackBooking = {
        ...booking,
        id: `cb_${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: CallbackStatus.BOOKED,
        engineerName: booking.engineerName ?? 'Er. Vikram',
      };
      useCallbackStore.setState((s) => ({
        callbacks: [next, ...s.callbacks],
        lastBookedId: next.id,
      }));
      return next;
    },
  };

  return selector ? selector(state) : state;
}
