import { MOCK_REPORT } from '@/mocks/requests';
import { generateId } from '@/utils/format';
import type { RequestReportSummary, ServiceRequest } from '@/types';
import type {
  MockReportRequestResult,
  MockSoilGaugeResult,
  ReportSampleExplanation,
  ReportSelectedService,
  UploadedReportDocument,
} from '@/types/report';

/**
 * Frontend-only mock report services.
 * All results are clearly marked as mock / pending — no real verification claims.
 */
export const reportService = {
  /** Illustrative Screen 12 copy — not the customer's real engineering result. */
  getSampleExplanation(): ReportSampleExplanation {
    return {
      technicalLabel: 'YOUR REPORT SAYS',
      technicalValue: 'Safe bearing capacity: 150 kN/m²',
      plainLabel: 'IN SIMPLE WORDS',
      plainValue: 'Every square metre of your soil can safely carry about 15 tonnes.',
      isIllustrative: true,
    };
  },

  /** Illustrative Screen 13 gauge — data-driven mock, not a structural assessment. */
  getMockGaugeResult(): MockSoilGaugeResult {
    return {
      level: 'OK',
      caption: 'Safe for a 2-storey house. No extra depth needed.',
      isIllustrative: true,
    };
  },

  /**
   * Mock "upload" — stores metadata locally only.
   * Future: Cloudflare R2 / API multipart upload.
   */
  async mockUploadReport(
    document: UploadedReportDocument,
  ): Promise<{ status: 'mock_pending'; documentId: string }> {
    await delay(350);
    return {
      status: 'mock_pending',
      documentId: document.id,
    };
  },

  async mockRequestNewSoilTest(params: {
    lessonId?: string | null;
    checkType?: string | null;
  }): Promise<MockReportRequestResult> {
    await delay(300);
    return buildMockResult('NEW_TEST', params);
  },

  async mockRequestReportExplanation(params: {
    documentId?: string | null;
    lessonId?: string | null;
  }): Promise<MockReportRequestResult> {
    await delay(300);
    return {
      ...buildMockResult('REPORT_EXPLANATION', params),
      message:
        'Mock pending: report explanation request created. An engineer has not verified anything yet.',
    };
  },

  async mockRequestExpertVerification(params: {
    documentId?: string | null;
    lessonId?: string | null;
  }): Promise<MockReportRequestResult> {
    await delay(300);
    return {
      ...buildMockResult('EXPERT_VERIFICATION', params),
      message:
        'Mock pending: expert verification request created. No real verification has occurred.',
    };
  },

  async mockRequestEngineerCallback(): Promise<MockReportRequestResult> {
    await delay(250);
    return buildMockResult('TEAM_CALLBACK', {});
  },

  /**
   * Returns report explanation data for a request.
   * Falls back to illustrative sample content when no real report exists.
   */
  async getReportByRequestId(
    request?: ServiceRequest,
  ): Promise<RequestReportSummary | null> {
    await delay(200);
    if (request?.report) return request.report;
    if (request?.reportReady || request?.status === 'report_ready' || request?.status === 'completed') {
      return {
        ...MOCK_REPORT,
        reportId: `URP-${request.id.replace(/\D/g, '').slice(-4) || '0000'}`,
        requestId: request.id,
        isIllustrative: true,
      };
    }
    return null;
  },
};

function buildMockResult(
  service: ReportSelectedService,
  _params: Record<string, unknown>,
): MockReportRequestResult {
  return {
    id: generateId('mock_req'),
    status: 'mock_pending',
    service,
    message: `Mock pending: ${service} request recorded for backend integration.`,
    createdAt: new Date().toISOString(),
  };
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
