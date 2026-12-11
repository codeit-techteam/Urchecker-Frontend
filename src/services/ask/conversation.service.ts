import { aiChatService } from './ai-chat.service';
import type { Conversation } from '@/types';

/** Thin wrapper around AI chat conversation APIs for Ask section */
export const conversationService = {
  create: (input?: { customerId?: string; title?: string }) =>
    aiChatService.createConversation(input ?? {}),

  getById: (id: string) => aiChatService.getConversation(id),

  list: (customerId?: string) => aiChatService.getConversations(customerId),

  hydrate: (items: Conversation[]) => aiChatService.hydrateConversations(items),
};
