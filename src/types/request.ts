export type RequestStatus =
  | 'draft'
  | 'pending_otp'
  | 'received'
  | 'email_sent'
  | 'quote_preparation'
  | 'quote_sent'
  | 'quote_accepted'
  | 'visit_scheduled'
  | 'visit_completed'
  | 'report_processing'
  | 'report_ready'
  | 'completed'
  | 'cancelled';

export type PreferredTime = 'morning' | 'afternoon' | 'evening';

export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';

export type QuoteLineItem = {
  id: string;
  label: string;
  amount: number;
};

export type Quote = {
  id: string;
  requestId: string;
  validUntil: string;
  items: QuoteLineItem[];
  subtotal: number;
  gstPercent: number;
  gstAmount: number;
  total: number;
  currency: 'INR';
  /** True only when a backend/email provider has confirmed delivery. */
  emailSent: boolean;
  status: QuoteStatus;
};

export type RequestMilestoneKey =
  | 'received'
  | 'email_sent'
  | 'quote_sent'
  | 'quote_accepted'
  | 'visit_scheduled'
  | 'report_ready';

export type RequestMilestone = {
  key: RequestMilestoneKey;
  label: string;
  completedAt?: string;
  isCurrent?: boolean;
};

export type RequestReportSummary = {
  reportId: string;
  requestId: string;
  bearingCapacity: number;
  requiredCapacity: number;
  unit: string;
  gaugeLevel: 'LOW' | 'OK' | 'STRONG';
  summaryLabel: string;
  findings: string[];
  nextAction: string;
  /** Demo content only — not a verified engineering assessment. */
  isIllustrative: boolean;
  expertVerificationStatus: 'none' | 'pending' | 'verified';
  documentUrl?: string;
  createdAt: string;
  nextLessonId?: string;
  nextLessonTitle?: string;
  nextLessonEpisode?: string;
};

export type ServiceRequest = {
  id: string;
  checkType: string;
  checkTitle: string;
  checkEpisode?: number;
  fullName: string;
  mobile: string;
  email: string;
  city: string;
  area: string;
  address: string;
  pinCode: string;
  preferredTime: PreferredTime;
  buildingStage?: string;
  propertyType?: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  quote?: Quote;
  report?: RequestReportSummary;
  visitDate?: string;
  reportReady?: boolean;
  phoneVerified?: boolean;
  isDemo?: boolean;
  flow: 'get_it_done' | 'verify_report' | 'explain_report';
};

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  draft: 'Draft',
  pending_otp: 'Pending OTP',
  received: 'Received',
  email_sent: 'Email sent',
  quote_preparation: 'Quote prep',
  quote_sent: 'Quote sent',
  quote_accepted: 'Quote accepted',
  visit_scheduled: 'Visit scheduled',
  visit_completed: 'Visit done',
  report_processing: 'Report processing',
  report_ready: 'Report ready',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const ACTIVE_REQUEST_STATUSES: RequestStatus[] = [
  'draft',
  'pending_otp',
  'received',
  'email_sent',
  'quote_preparation',
  'quote_sent',
  'quote_accepted',
  'visit_scheduled',
  'visit_completed',
  'report_processing',
  'report_ready',
];
