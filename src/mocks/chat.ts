/**
 * Backward-compatible Ask mocks.
 * Canonical seed data lives in services/ask/ask.mock.ts
 */
import {
  CHAT_FOLLOW_UPS,
  MOCK_SEED_CALLBACKS,
  MOCK_SEED_CONVERSATIONS,
  SUGGESTED_QUESTIONS,
} from '@/services/ask/ask.mock';
import { buildMockAiResponse } from '@/services/ask/ai-chat.mock';
import {
  ConversationStatus,
  type CallbackBooking,
  type ChatMessage,
  type ConversationSummary,
} from '@/types';

export { SUGGESTED_QUESTIONS, CHAT_FOLLOW_UPS };

export const MOCK_CONVERSATIONS: ConversationSummary[] = [
  {
    id: MOCK_SEED_CONVERSATIONS[0].id,
    title: MOCK_SEED_CONVERSATIONS[0].title,
    subtitle: 'Mr. Checker · Yesterday',
    status: 'answered',
    type: 'chat',
    updatedAt: MOCK_SEED_CONVERSATIONS[0].updatedAt,
    conversationId: MOCK_SEED_CONVERSATIONS[0].id,
  },
  {
    id: `hist_${MOCK_SEED_CALLBACKS[0].id}`,
    title: `Callback: ${MOCK_SEED_CALLBACKS[0].engineerName}`,
    subtitle: MOCK_SEED_CALLBACKS[0].slot,
    status: 'booked',
    type: 'callback',
    updatedAt: MOCK_SEED_CALLBACKS[0].createdAt,
    callbackId: MOCK_SEED_CALLBACKS[0].id,
  },
];

export const MOCK_CHAT_SEED: ChatMessage[] = MOCK_SEED_CONVERSATIONS[0].messages;

export const MOCK_CALLBACKS: CallbackBooking[] = MOCK_SEED_CALLBACKS;

export function mockAiReply(question: string): string {
  return buildMockAiResponse(question).content;
}

export function conversationToSummary(
  conversation: (typeof MOCK_SEED_CONVERSATIONS)[number],
): ConversationSummary {
  return {
    id: conversation.id,
    title: conversation.title,
    subtitle:
      conversation.status === ConversationStatus.ANSWERED
        ? 'Mr. Checker · Just now'
        : 'Mr. Checker · Active',
    status: 'answered',
    type: 'chat',
    updatedAt: conversation.updatedAt,
    conversationId: conversation.id,
  };
}
