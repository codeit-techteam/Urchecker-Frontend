import { ENV } from '@/constants/config';
import { delay } from '@/utils/delay';
import { generateId } from '@/utils/format';
import type {
  DiagnosisChatMessage,
  DiagnosisAnswer,
  DiagnosisCategory,
  DiagnosisResult,
  MediaAttachment,
  QuotationReview,
} from '@/types';
import { mockDiagnosisResults, mockFollowUpQuestions } from '@/mocks/diagnosis';

/**
 * AI service layer — integration-ready for Claude (vision + web search)
 * via the Node.js backend. API keys must NEVER live in the mobile app.
 *
 * Backend contract (planned):
 *   POST /ai/diagnose        — text + media diagnosis
 *   POST /ai/chat            — conversational follow-up
 *   POST /ai/quotation-review — quotation analysis
 */
export const aiService = {
  async analyzeProblem(input: {
    category?: DiagnosisCategory;
    description?: string;
    answers?: DiagnosisAnswer[];
    media?: MediaAttachment[];
  }): Promise<DiagnosisResult> {
    if (ENV.useMockApi) {
      await delay(2200);
      const category = input.category || 'other';
      const base = mockDiagnosisResults[category] || mockDiagnosisResults.other;
      return {
        ...base,
        id: generateId('diag'),
        createdAt: new Date().toISOString(),
        summary:
          input.description?.slice(0, 120) ||
          base.summary,
      };
    }
    // Backend proxies to Claude with vision + web search
    throw new Error('Live AI API not configured — use backend /ai/diagnose');
  },

  async getFollowUpQuestions(category: DiagnosisCategory): Promise<string[]> {
    if (ENV.useMockApi) {
      await delay(600);
      return mockFollowUpQuestions[category] || mockFollowUpQuestions.other;
    }
    throw new Error('Live AI API not configured');
  },

  async chat(input: {
    caseId?: string;
    messages: DiagnosisChatMessage[];
    userMessage: string;
  }): Promise<DiagnosisChatMessage> {
    if (ENV.useMockApi) {
      await delay(1200);
      return {
        id: generateId('msg'),
        role: 'assistant',
        content: buildMockReply(input.userMessage),
        createdAt: new Date().toISOString(),
      };
    }
    throw new Error('Live AI API not configured — use backend /ai/chat');
  },

  async reviewQuotation(input: {
    proposedWork: string[];
    caseSummary?: string;
    sourceType: 'pdf' | 'image' | 'manual';
  }): Promise<QuotationReview> {
    if (ENV.useMockApi) {
      await delay(1800);
      return {
        id: generateId('quote'),
        sourceType: input.sourceType,
        proposedWork: input.proposedWork,
        matchingItems: input.proposedWork.slice(0, Math.max(1, input.proposedWork.length - 1)),
        missingItems: [
          'Root-cause waterproofing (not just surface patch)',
          'Warranty period in writing',
          'Site protection / debris disposal',
        ],
        questionsToAsk: [
          'Will you fix the source of water ingress, or only the visible damage?',
          'What is the warranty on materials and workmanship?',
          'Is scaffolding / safety equipment included?',
          'Who is responsible if the leak returns within 6 months?',
        ],
        summary:
          'The quotation covers surface repairs but may miss addressing the root cause. Ask the contractor to confirm waterproofing scope before approving.',
        createdAt: new Date().toISOString(),
      };
    }
    throw new Error('Live AI API not configured — use backend /ai/quotation-review');
  },
};

function buildMockReply(userMessage: string): string {
  const lower = userMessage.toLowerCase();
  if (lower.includes('urgent') || lower.includes('emergency')) {
    return 'If water is actively dripping onto electrical fittings or the ceiling looks bulged, treat this as high urgency. Switch off nearby circuits if safe, place a bucket, and book an expert inspection today.';
  }
  if (lower.includes('cost') || lower.includes('price') || lower.includes('kitna')) {
    return 'Typical DIY sealing materials in India cost ₹300–₹1,500. A verified expert inspection usually has a transparent one-time fee. Repair costs vary by root cause — that is why Mr. Checker recommends diagnosis first.';
  }
  return 'Based on what you shared, start by checking for active water source (terrace, bathroom above, or pipe joints). I can walk you through a step-by-step check, or we can book a verified expert for an on-site inspection.';
}
