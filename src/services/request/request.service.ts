import { delay } from '@/utils/delay';
import { buildQuoteForRequest } from '@/services/quote/quote.service';
import type { PreferredTime, ServiceRequest } from '@/types';

export type CreateRequestInput = {
  fullName: string;
  mobile: string;
  email: string;
  city: string;
  area: string;
  address: string;
  pinCode: string;
  checkType: string;
  checkTitle: string;
  preferredTime: PreferredTime;
  flow: ServiceRequest['flow'];
  buildingStage?: string;
  propertyType?: string;
};

function nextRequestId(): string {
  return `UCR-${Math.floor(2000 + Math.random() * 7000)}`;
}

/**
 * Frontend mock request service.
 * Persists nothing remotely — Zustand store remains source of truth locally.
 */
export const requestService = {
  async createRequest(input: CreateRequestInput): Promise<ServiceRequest> {
    await delay(250);
    const now = new Date().toISOString();
    const request: ServiceRequest = {
      id: nextRequestId(),
      checkType: input.checkType,
      checkTitle: input.checkTitle,
      fullName: input.fullName,
      mobile: input.mobile,
      email: input.email,
      city: input.city,
      area: input.area,
      address: input.address,
      pinCode: input.pinCode,
      preferredTime: input.preferredTime,
      buildingStage: input.buildingStage,
      propertyType: input.propertyType ?? 'Home',
      status: 'received',
      createdAt: now,
      updatedAt: now,
      phoneVerified: true,
      flow: input.flow,
      isDemo: false,
    };
    return request;
  },

  async getRequests(requests: ServiceRequest[]): Promise<ServiceRequest[]> {
    await delay(150);
    return [...requests].sort(
      (a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime(),
    );
  },

  async getRequestById(
    requests: ServiceRequest[],
    id: string,
  ): Promise<ServiceRequest | undefined> {
    await delay(100);
    return requests.find((r) => r.id === id);
  },

  async updateRequestStatus(
    request: ServiceRequest,
    status: ServiceRequest['status'],
    extra?: Partial<ServiceRequest>,
  ): Promise<ServiceRequest> {
    await delay(150);
    return {
      ...request,
      ...extra,
      status,
      updatedAt: new Date().toISOString(),
    };
  },

  /** Attach an illustrative quote for demo quote-ready states. */
  attachDemoQuote(request: ServiceRequest): ServiceRequest {
    const quote = buildQuoteForRequest(request);
    return {
      ...request,
      quote,
      status: 'quote_sent',
      updatedAt: new Date().toISOString(),
    };
  },
};
