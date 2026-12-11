export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export const SUPPORT_FAQS: FaqItem[] = [
  {
    id: 'quote-time',
    question: 'How long does a quote take?',
    answer: '24 to 48 hours. You get it by email and in Requests.',
  },
  {
    id: 'experts',
    question: "Who are UrChecker's experts?",
    answer:
      'Licensed engineers and verified labs in your city. Every checker is trained on our standard checklist.',
  },
  {
    id: 'payment',
    question: 'When do I pay?',
    answer:
      'After you review and accept the quote. No payment is taken until you approve the visit and tests.',
  },
  {
    id: 'reschedule',
    question: 'Can I reschedule a visit?',
    answer: 'Yes — open the request in Requests and pick a new slot, or call support.',
  },
  {
    id: 'data',
    question: 'Is my data safe?',
    answer:
      'Photos and reports are encrypted in transit. You control what is shared with engineers and partners.',
  },
];