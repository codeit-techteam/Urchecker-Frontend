/** Section 5 – ASK domain models */

export enum ConversationStatus {
  ACTIVE = 'ACTIVE',
  ANSWERED = 'ANSWERED',
  CLOSED = 'CLOSED',
}

export enum MessageRole {
  USER = 'USER',
  ASSISTANT = 'ASSISTANT',
  SYSTEM = 'SYSTEM',
}

export enum DeliveryStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  FAILED = 'FAILED',
}

export enum CallbackStatus {
  PENDING = 'PENDING',
  BOOKED = 'BOOKED',
  CONFIRMED = 'CONFIRMED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum CallbackTopic {
  SOIL_TEST = 'SOIL_TEST',
  CRACKS = 'CRACKS',
  REPORT = 'REPORT',
  QUOTE = 'QUOTE',
  OTHER = 'OTHER',
}

export type ChatAttachment = {
  id: string;
  type: 'image' | 'video_lesson' | 'document';
  uri?: string;
  title?: string;
  lessonId?: string;
  durationLabel?: string;
};

export type SuggestedAction = {
  id: string;
  label: string;
  type: 'talk_to_engineer' | 'get_check_done' | 'open_lesson' | 'follow_up';
  payload?: string;
};

export type ChatMessage = {
  id: string;
  conversationId: string;
  role: MessageRole | 'user' | 'assistant' | 'system';
  /** Primary message body */
  content: string;
  /** @deprecated Prefer `content` — kept for older components */
  text?: string;
  attachments?: ChatAttachment[];
  createdAt: string;
  suggestedActions?: SuggestedAction[];
  suggestedReplies?: string[];
  deliveryStatus?: DeliveryStatus;
  videoCard?: {
    title: string;
    durationLabel: string;
    lessonId?: string;
  };
};

export type Conversation = {
  id: string;
  customerId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
  status: ConversationStatus;
};

/** History row shown on Screen 23 (chat or callback) */
export type ConversationSummary = {
  id: string;
  title: string;
  subtitle: string;
  status: 'answered' | 'pending' | 'booked' | ConversationStatus | CallbackStatus;
  type: 'chat' | 'callback';
  updatedAt: string;
  conversationId?: string;
  callbackId?: string;
};

export type CallbackTimeSlot = {
  id: string;
  label: string;
  startAt: string;
  endAt: string;
  available: boolean;
};

export type CallbackBooking = {
  id: string;
  customerId?: string;
  topic: CallbackTopic | string;
  topicLabel?: string;
  question: string;
  attachmentUrls?: string[];
  photoUri?: string;
  preferredDate?: string;
  preferredTimeSlot?: string;
  /** Display label e.g. "Tomorrow 10–12" */
  slot: string;
  contactNumber?: string;
  mobile: string;
  engineerName?: string;
  status: CallbackStatus | 'booked' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt?: string;
  referenceId?: string;
};

export type AskHistoryItem =
  | {
      kind: 'conversation';
      id: string;
      title: string;
      subtitle: string;
      status: ConversationStatus;
      updatedAt: string;
    }
  | {
      kind: 'callback';
      id: string;
      title: string;
      subtitle: string;
      status: CallbackStatus;
      updatedAt: string;
      engineerName?: string;
    };
