import {
  CallbackStatus,
  ConversationStatus,
  MessageRole,
  type CallbackBooking,
  type Conversation,
} from '@/types';

/** Seed data aligned with Screen 23–24 wireframes (development only). */

export const SUGGESTED_QUESTIONS = [
  'Is this crack serious?',
  'Do I need a soil test?',
  "What's in a quote?",
] as const;

export const CHAT_FOLLOW_UPS = [
  'What does a soil test check?',
  'Show the cracks lesson',
] as const;

const DEMO_CONV_ID = 'conv_demo_soil';

export const MOCK_SEED_CONVERSATIONS: Conversation[] = [
  {
    id: DEMO_CONV_ID,
    customerId: 'user_demo',
    title: 'Is this crack serious?',
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-10T18:00:00.000Z',
    status: ConversationStatus.ANSWERED,
    messages: [
      {
        id: 'm_demo_1',
        conversationId: DEMO_CONV_ID,
        role: MessageRole.USER,
        content: 'Do I need a soil test for a 2-storey house?',
        text: 'Do I need a soil test for a 2-storey house?',
        createdAt: '2026-12-10T10:01:00.000Z',
      },
      {
        id: 'm_demo_2',
        conversationId: DEMO_CONV_ID,
        role: MessageRole.ASSISTANT,
        content:
          'Yes. Even for 2 storeys, the soil decides how deep the footings go. The test takes 2–3 days.',
        text: 'Yes. Even for 2 storeys, the soil decides how deep the footings go. The test takes 2–3 days.',
        createdAt: '2026-12-10T10:01:05.000Z',
        videoCard: {
          title: 'WATCH: SOIL TEST',
          durationLabel: '0:20',
          lessonId: 'plot-ep01',
        },
        suggestedReplies: [...CHAT_FOLLOW_UPS],
      },
      {
        id: 'm_demo_3',
        conversationId: DEMO_CONV_ID,
        role: MessageRole.USER,
        content: 'Is this crack serious?',
        text: 'Is this crack serious?',
        createdAt: '2026-12-10T17:58:00.000Z',
        attachments: [
          {
            id: 'att_demo_crack',
            type: 'image',
            uri: undefined,
            title: 'Crack photo',
          },
        ],
      },
      {
        id: 'm_demo_4',
        conversationId: DEMO_CONV_ID,
        role: MessageRole.ASSISTANT,
        content:
          'It looks like a hairline crack. Mark both ends with a pencil and check again in 2 weeks. If it grows, an engineer should see it.\n\nThis is educational guidance only — a photo cannot confirm structural safety.',
        text: 'It looks like a hairline crack. Mark both ends with a pencil and check again in 2 weeks. If it grows, an engineer should see it.\n\nThis is educational guidance only — a photo cannot confirm structural safety.',
        createdAt: '2026-12-10T17:58:08.000Z',
        suggestedActions: [
          {
            id: 'talk_engineer',
            label: 'TALK TO AN ENGINEER',
            type: 'talk_to_engineer',
          },
          {
            id: 'get_check',
            label: 'GET A CHECK DONE',
            type: 'get_check_done',
          },
        ],
        suggestedReplies: [...CHAT_FOLLOW_UPS],
      },
    ],
  },
];

export const MOCK_SEED_CALLBACKS: CallbackBooking[] = [
  {
    id: 'cb_demo_1',
    referenceId: 'URC-DEMO0001',
    customerId: 'user_demo',
    topic: 'CRACKS',
    topicLabel: 'Cracks',
    question: 'Diagonal crack near balcony door',
    slot: 'Tomorrow · 10–12 AM',
    preferredTimeSlot: 'tomorrow-10-12',
    mobile: '9876543210',
    contactNumber: '9876543210',
    engineerName: 'Er. Vikram',
    status: CallbackStatus.BOOKED,
    createdAt: '2026-12-10T12:00:00.000Z',
    updatedAt: '2026-12-10T12:00:00.000Z',
  },
];

export { DEMO_CONV_ID };
