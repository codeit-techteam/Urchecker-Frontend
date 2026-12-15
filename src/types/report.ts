import type { MediaAttachment } from './diagnosis';

/** Journey status for Section 3 report / service flow. */
export type ReportStatus =
  | 'NOT_STARTED'
  | 'REPORT_AVAILABLE'
  | 'REPORT_NOT_AVAILABLE'
  | 'DOCUMENT_SELECTED'
  | 'PENDING_EXPLANATION'
  | 'PENDING_VERIFICATION'
  | 'REQUEST_CREATED';

export type ReportSelectedService =
  | 'NEW_TEST'
  | 'REPORT_EXPLANATION'
  | 'EXPERT_VERIFICATION'
  | 'TEAM_CALLBACK';

export type ReportJourney = 'not_yet' | 'already_done';

export type HasReportChoice = 'yes' | 'no' | null;

export type NoReportAction = 'retest' | 'talk' | null;

export type ExplainOrVerifyChoice = 'explain_report' | 'verify_report' | null;

/** Illustrative sample used on Screen 12 — not a real engineering result. */
export type ReportSampleExplanation = {
  technicalLabel: string;
  technicalValue: string;
  plainLabel: string;
  plainValue: string;
  isIllustrative: true;
};

/** Mock gauge levels for Screen 13 sample visualization. */
export type SoilStrengthLevel = 'LOW' | 'OK' | 'STRONG';

export type MockSoilGaugeResult = {
  level: SoilStrengthLevel;
  caption: string;
  isIllustrative: true;
};

export type UploadedReportDocument = {
  id: string;
  uri: string;
  name: string;
  mimeType?: string;
  size?: number;
  type: MediaAttachment['type'];
  readable?: boolean;
  readableReason?: string;
};

export type MockReportRequestResult = {
  id: string;
  status: 'mock_pending';
  service: ReportSelectedService;
  message: string;
  createdAt: string;
};
