import type { ChatAttachment, SuggestedAction } from '@/types';
import { MessageRole } from '@/types';

/**
 * Mock AI responses for development.
 * Clearly identified as mock — not a live model.
 * Safety: educational guidance only; escalate structural concerns.
 */

export type MockAiPayload = {
  content: string;
  suggestedActions?: SuggestedAction[];
  suggestedReplies?: string[];
  videoCard?: {
    title: string;
    durationLabel: string;
    lessonId?: string;
  };
  safetyCritical?: boolean;
};

const ENGINEER_ACTIONS: SuggestedAction[] = [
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
];

const CRACK_RESPONSE: MockAiPayload = {
  content:
    'It looks like a hairline crack. Mark both ends with a pencil and check again in 2 weeks. If it grows, an engineer should see it.\n\nThis is educational guidance only — a photo cannot confirm structural safety.',
  suggestedActions: ENGINEER_ACTIONS,
  suggestedReplies: ['What does a soil test check?', 'Show the cracks lesson'],
  safetyCritical: true,
};

const SOIL_RESPONSE: MockAiPayload = {
  content:
    'Yes. Even for 2 storeys, the soil decides how deep the footings go. The test takes 2–3 days.',
  videoCard: {
    title: 'WATCH: SOIL TEST',
    durationLabel: '0:20',
    lessonId: 'plot-ep01',
  },
  suggestedReplies: ['What does a soil test check?', 'Show the cracks lesson'],
};

const QUOTE_RESPONSE: MockAiPayload = {
  content:
    'A quote lists the site visit, tests, report and plain-language explanation. No payment is taken until you accept. GST is shown separately.',
  suggestedActions: ENGINEER_ACTIONS,
  suggestedReplies: ["What's in a quote?", 'Talk to an engineer'],
};

const SOIL_CHECK_DETAIL: MockAiPayload = {
  content:
    'A soil test checks how strong and stable the ground is — bearing capacity, moisture and soil type. That tells engineers how deep and wide your foundations should be.',
  videoCard: {
    title: 'WATCH: SOIL TEST',
    durationLabel: '0:20',
    lessonId: 'plot-ep01',
  },
  suggestedReplies: ['Do I need a soil test?', 'Talk to an engineer'],
};

const CRACKS_LESSON: MockAiPayload = {
  content:
    'Cracks lesson: hairline plaster cracks are common. Diagonal cracks near doors, or cracks that widen over time, need an engineer look. Open the cracks lesson for a short plain-language walkthrough.',
  suggestedActions: [
    {
      id: 'open_cracks_lesson',
      label: 'OPEN CRACKS LESSON',
      type: 'open_lesson',
      payload: 'built-ep01',
    },
    ...ENGINEER_ACTIONS,
  ],
  suggestedReplies: ['Is this crack serious?', 'Get a check done'],
};

const DEFAULT_RESPONSE: MockAiPayload = {
  content:
    "Good question. I can explain building checks in plain words — cracks, soil tests, quotes and reports. For safety decisions, please talk to a verified engineer.\n\n(This reply is from UrChecker's development mock AI — not a live model.)",
  suggestedActions: ENGINEER_ACTIONS,
  suggestedReplies: [
    'Is this crack serious?',
    'Do I need a soil test?',
    "What's in a quote?",
  ],
};

function normalize(q: string): string {
  return q.trim().toLowerCase().replace(/[’']/g, "'");
}

export function buildMockAiResponse(
  message: string,
  attachments?: ChatAttachment[],
): MockAiPayload {
  const q = normalize(message);
  const hasImage = Boolean(attachments?.some((a) => a.type === 'image' && a.uri));

  if (
    q.includes('crack serious') ||
    q === 'is this crack serious?' ||
    (hasImage && q.includes('crack'))
  ) {
    return CRACK_RESPONSE;
  }

  if (
    q.includes('soil test') &&
    (q.includes('2-storey') ||
      q.includes('2 storey') ||
      q.includes('two storey') ||
      q.includes('do i need'))
  ) {
    return SOIL_RESPONSE;
  }

  if (q.includes('what does a soil test check') || q.includes('soil test check')) {
    return SOIL_CHECK_DETAIL;
  }

  if (q.includes('cracks lesson') || q.includes('show the cracks')) {
    return CRACKS_LESSON;
  }

  if (q.includes('soil')) {
    return SOIL_RESPONSE;
  }

  if (q.includes('quote')) {
    return QUOTE_RESPONSE;
  }

  if (q.includes('crack')) {
    return CRACK_RESPONSE;
  }

  if (hasImage) {
    return {
      content:
        'Thanks for the photo. From a picture alone I cannot confirm structural safety. I can share general guidance, but a verified engineer should review anything that worries you.',
      suggestedActions: ENGINEER_ACTIONS,
      suggestedReplies: ['Talk to an engineer', 'Is this crack serious?'],
      safetyCritical: true,
    };
  }

  return DEFAULT_RESPONSE;
}

export const MOCK_AI_DISCLAIMER =
  'Mr. Checker is an AI guide. For safety decisions, talk to an engineer.';

export const MOCK_SYSTEM_GREETING = {
  role: MessageRole.ASSISTANT,
  content:
    "Hi! I'm Mr. Checker. Ask me about cracks, soil tests, quotes or reports — in plain words.",
} as const;
