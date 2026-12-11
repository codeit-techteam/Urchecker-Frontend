import { ENV } from '@/constants/config';
import { delay } from '@/utils/delay';
import { generateId } from '@/utils/format';
import {
  ConversationStatus,
  DeliveryStatus,
  MessageRole,
  type ChatMessage,
  type Conversation,
} from '@/types';
import { buildMockAiResponse } from './ai-chat.mock';
import type { AiChatService, SendMessageInput, SendMessageResult } from './ai-chat.types';

/** In-memory conversation cache used by the mock service layer */
const conversationDb = new Map<string, Conversation>();

function messageBody(msg: ChatMessage): string {
  return msg.content || msg.text || '';
}

function ensureMessageShape(msg: ChatMessage): ChatMessage {
  const content = messageBody(msg);
  return {
    ...msg,
    content,
    text: content,
    role: normalizeRole(msg.role),
  };
}

function normalizeRole(
  role: ChatMessage['role'],
): MessageRole | 'user' | 'assistant' | 'system' {
  if (role === 'user' || role === MessageRole.USER) return MessageRole.USER;
  if (role === 'assistant' || role === MessageRole.ASSISTANT) return MessageRole.ASSISTANT;
  if (role === 'system' || role === MessageRole.SYSTEM) return MessageRole.SYSTEM;
  return role;
}

function createEmptyConversation(customerId = 'local', title = 'New chat'): Conversation {
  const id = generateId('conv');
  const now = new Date().toISOString();
  const conversation: Conversation = {
    id,
    customerId,
    title,
    createdAt: now,
    updatedAt: now,
    messages: [],
    status: ConversationStatus.ACTIVE,
  };
  conversationDb.set(id, conversation);
  return conversation;
}

async function sendMessageMock(input: SendMessageInput): Promise<SendMessageResult> {
  await delay(850);

  let conversation =
    (input.conversationId && conversationDb.get(input.conversationId)) ||
    createEmptyConversation(input.customerId, input.message.slice(0, 48) || 'New chat');

  if (!input.conversationId) {
    conversation.title = input.message.slice(0, 48) || 'New chat';
  }

  const now = new Date().toISOString();
  const userMessage: ChatMessage = ensureMessageShape({
    id: generateId('msg'),
    conversationId: conversation.id,
    role: MessageRole.USER,
    content: input.message.trim(),
    text: input.message.trim(),
    attachments: input.attachments,
    createdAt: now,
    deliveryStatus: DeliveryStatus.SENT,
  });

  const mock = buildMockAiResponse(input.message, input.attachments);
  const assistantMessage: ChatMessage = ensureMessageShape({
    id: generateId('msg'),
    conversationId: conversation.id,
    role: MessageRole.ASSISTANT,
    content: mock.content,
    text: mock.content,
    createdAt: new Date().toISOString(),
    suggestedActions: mock.suggestedActions,
    suggestedReplies: mock.suggestedReplies,
    videoCard: mock.videoCard,
    deliveryStatus: DeliveryStatus.SENT,
  });

  conversation = {
    ...conversation,
    title: conversation.messages.length === 0 ? input.message.slice(0, 48) : conversation.title,
    messages: [...conversation.messages, userMessage, assistantMessage],
    updatedAt: assistantMessage.createdAt,
    status: ConversationStatus.ANSWERED,
  };
  conversationDb.set(conversation.id, conversation);

  return {
    conversationId: conversation.id,
    messageId: assistantMessage.id,
    role: 'ASSISTANT',
    content: assistantMessage.content,
    createdAt: assistantMessage.createdAt,
    suggestedActions: assistantMessage.suggestedActions,
    suggestedReplies: assistantMessage.suggestedReplies,
    videoCard: assistantMessage.videoCard,
    userMessage,
    assistantMessage,
    conversation,
    isMock: true,
  };
}

async function sendMessageLive(_input: SendMessageInput): Promise<SendMessageResult> {
  // Backend-ready: POST /ask/chat with auth + attachment refs (R2)
  throw new Error('Live AI chat API not configured — use mock mode (EXPO_PUBLIC_USE_MOCK_API=true)');
}

export const aiChatService: AiChatService & {
  hydrateConversations: (items: Conversation[]) => void;
  clearCache: () => void;
} = {
  async sendMessage(input) {
    if (ENV.useMockApi) {
      return sendMessageMock(input);
    }
    return sendMessageLive(input);
  },

  async getConversation(id) {
    await delay(120);
    return conversationDb.get(id) ?? null;
  },

  async getConversations(customerId) {
    await delay(120);
    const all = Array.from(conversationDb.values());
    return all
      .filter((c) => !customerId || c.customerId === customerId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async createConversation({ customerId, title }) {
    await delay(80);
    return createEmptyConversation(customerId, title);
  },

  hydrateConversations(items) {
    items.forEach((c) => conversationDb.set(c.id, c));
  },

  clearCache() {
    conversationDb.clear();
  },
};
