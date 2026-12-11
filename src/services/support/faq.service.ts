import { SUPPORT_FAQS, type FaqItem } from '@/mocks/support';
import { ENV } from '@/constants/config';
import { delay } from '@/utils/delay';

/**
 * FAQ service — currently returns configured business FAQs from mock config.
 * Replace with API fetch when a CMS/backend FAQ endpoint exists.
 */
export const faqService = {
  async list(): Promise<FaqItem[]> {
    if (ENV.useMockApi) {
      await delay(50);
      return SUPPORT_FAQS;
    }
    throw new Error('Live FAQ API not configured');
  },

  search(query: string, items: FaqItem[] = SUPPORT_FAQS): FaqItem[] {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (f) =>
        f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q),
    );
  },
};

export type { FaqItem };
