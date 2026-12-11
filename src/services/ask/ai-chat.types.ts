import type {
  ChatAttachment,
  ChatMessage,
  Conversation,
  SuggestedAction,
} from '@/types';

export type SendMessageInput = {
  conversationId?: string | null;
  customerId?: string;
  message: string;
  attachments?: ChatAttachment[];
};

export type SendMessageResult = {
  conversationId: string;
  messageId: string;
  role: 'ASSISTANT';
  content: string;
  createdAt: string;
  suggestedActions?: SuggestedAction[];
  suggestedReplies?: string[];
  videoCard?: ChatMessage['videoCard'];
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
  conversation: Conversation;
  isMock: boolean;
};

export type AiChatService = {
  sendMessage: (input: SendMessageInput) => Promise<SendMessageResult>;
  getConversation: (id: string) => Promise<Conversation | null>;
  getConversations: (customerId?: string) => Promise<Conversation[]>;
  createConversation: (input: {
    customerId?: string;
    title?: string;
  }) => Promise<Conversation>;
};
