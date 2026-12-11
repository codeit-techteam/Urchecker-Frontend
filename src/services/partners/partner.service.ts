import { ENV } from '@/constants/config';
import { delay } from '@/utils/delay';
import { generateId } from '@/utils/format';
import type { PartnerApplication, PartnerInterestPayload } from '@/types/partner';

const submissions = new Map<string, PartnerApplication>();

function dedupeKey(payload: PartnerInterestPayload): string {
  return `${payload.mobile}:${payload.category}`.toLowerCase();
}

/**
 * Partner lead service — mock-ready for Node/Express/Supabase integration.
 * Approval is never granted from the client; status starts as submitted.
 */
export const partnerService = {
  async submitInterest(payload: PartnerInterestPayload): Promise<PartnerApplication> {
    if (!ENV.useMockApi) {
      throw new Error('Live partner API not configured');
    }

    await delay(900);

    const key = dedupeKey(payload);
    const existing = submissions.get(key);
    if (existing && existing.status !== 'rejected') {
      throw new Error('You already submitted interest for this partner type. Our team will contact you.');
    }

    const application: PartnerApplication = {
      id: generateId('partner'),
      fullName: payload.fullName.trim(),
      mobileNumber: payload.mobile,
      city: payload.city.trim(),
      partnerType: payload.category,
      yearsOfExperience: payload.yearsExperience,
      status: 'submitted',
      submittedAt: new Date().toISOString(),
      organizationName: payload.organizationName,
      qualification: payload.qualification,
      serviceAreas: payload.serviceAreas,
      certifications: payload.certifications,
    };

    submissions.set(key, application);
    return application;
  },

  async getStatus(id: string): Promise<PartnerApplication | null> {
    if (!ENV.useMockApi) {
      throw new Error('Live partner API not configured');
    }
    await delay(200);
    for (const app of submissions.values()) {
      if (app.id === id) return app;
    }
    return null;
  },
};
