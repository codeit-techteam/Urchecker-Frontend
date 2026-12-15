import { ACTIVE_REQUEST_STATUSES, REQUEST_STATUS_LABELS } from '@/types/request';
import type { RequestStatus, ServiceRequest } from '@/types';

export const REQUEST_CITIES = ['Gurugram', 'Delhi', 'Noida', 'Faridabad'] as const;

export const CHECK_OPTIONS = [
  {
    checkType: 'soil_test',
    checkTitle: '1. Soil test',
    label: '1. Soil test · Before you build',
    episode: 1,
  },
  {
    checkType: 'under_plot',
    checkTitle: "2. What's under your plot?",
    label: "2. What's under your plot · Before you build",
    episode: 2,
  },
  {
    checkType: 'design_safe',
    checkTitle: '3. Is your design safe?',
    label: '3. Is your design safe? · During build',
    episode: 3,
  },
  {
    checkType: 'plot_levels',
    checkTitle: '4. Plot levels and boundaries',
    label: '4. Plot levels and boundaries · Before you build',
    episode: 4,
  },
  { checkType: 'approvals', checkTitle: '1. Approvals checklist', label: '1. Approvals checklist · Planning', episode: 1 },
  { checkType: 'drawings', checkTitle: '2. Structural drawings', label: '2. Structural drawings · Planning', episode: 2 },
  { checkType: 'materials', checkTitle: '3. Material specs', label: '3. Material specs · Planning', episode: 3 },
  { checkType: 'foundation', checkTitle: '1. Foundation pour', label: '1. Foundation pour · Under construction', episode: 1 },
  { checkType: 'frame', checkTitle: '2. Column and beam check', label: '2. Column and beam check · Under construction', episode: 2 },
  { checkType: 'waterproofing', checkTitle: '3. Waterproofing', label: '3. Waterproofing · Under construction', episode: 3 },
  { checkType: 'documents', checkTitle: '1. Document check', label: '1. Document check · Buying', episode: 1 },
  { checkType: 'snag', checkTitle: '2. Snag list', label: '2. Snag list · Buying', episode: 2 },
  { checkType: 'structure', checkTitle: '3. Structure scan', label: '3. Structure scan · Buying', episode: 3 },
  { checkType: 'cracks', checkTitle: '1. Crack watch', label: '1. Crack watch · In use', episode: 1 },
  { checkType: 'damp', checkTitle: '2. Damp and seepage', label: '2. Damp and seepage · In use', episode: 2 },
  { checkType: 'safety', checkTitle: '3. Safety refresh', label: '3. Safety refresh · In use', episode: 3 },
  {
    checkType: 'verify_report',
    checkTitle: 'Soil report verify',
    label: 'Verify a report I have',
    episode: undefined,
  },
  {
    checkType: 'explain_report',
    checkTitle: 'Soil report explain',
    label: 'Explain a report I have',
    episode: undefined,
  },
] as const;

/** Reformat stored app titles that were saved in ALL CAPS before the typography update. */
export function displayCheckTitle(title: string): string {
  const letters = title.replace(/[^A-Za-z]/g, '');
  if (letters.length < 2 || letters !== letters.toUpperCase()) return title;

  let out = title.toLowerCase();
  out = out.replace(/(^|[.!?·]\s*)([a-z])/g, (_, prefix: string, ch: string) => prefix + ch.toUpperCase());
  out = out.replace(/\b(ai|otp|pdf|gst|sms|pin|ok|ep)\b/gi, (token) => token.toUpperCase());
  out = out.replace(/\bi\b/g, 'I').replace(/\bi'll\b/gi, "I'll").replace(/\bi'm\b/gi, "I'm");
  return out;
}

export function isActiveRequest(request: ServiceRequest): boolean {
  return ACTIVE_REQUEST_STATUSES.includes(request.status);
}

/** Five-dot progress tracker matching Screen 18 wireframe. */
export function requestProgress(request: ServiceRequest): { filled: number; label: string } {
  const { status } = request;
  if (status === 'received' || status === 'email_sent' || status === 'pending_otp') {
    return { filled: 1, label: 'Request' };
  }
  if (status === 'quote_preparation') {
    return { filled: 2, label: 'Quote' };
  }
  if (status === 'quote_sent' || status === 'quote_accepted') {
    return { filled: 2, label: 'Quote' };
  }
  if (status === 'visit_scheduled' || status === 'visit_completed') {
    return { filled: 4, label: 'Visit' };
  }
  if (status === 'report_processing' || status === 'report_ready') {
    return { filled: 5, label: 'Report' };
  }
  if (status === 'completed') {
    return { filled: 5, label: 'Report' };
  }
  return { filled: 1, label: 'Request' };
}

export function listStatusBadge(request: ServiceRequest): string {
  if (request.status === 'visit_scheduled' && request.visitDate) {
    const d = new Date(request.visitDate);
    const day = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    return `Visit ${day}`;
  }
  return REQUEST_STATUS_LABELS[request.status];
}

export function formatRequestListDate(createdAt: string): string {
  return new Date(createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatRequestDateTime(createdAt: string): string {
  return new Date(createdAt).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatQuoteValidUntil(validUntil: string): string {
  const d = new Date(validUntil);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

/** Index of the current actionable milestone in REQUEST_TIMELINE (0-based). */
export function timelineActionIndex(status: RequestStatus): number {
  switch (status) {
    case 'draft':
    case 'pending_otp':
    case 'received':
      return 1;
    case 'email_sent':
      return 2;
    case 'quote_preparation':
    case 'quote_sent':
      return 3;
    case 'quote_accepted':
      return 4;
    case 'visit_scheduled':
    case 'visit_completed':
      return 4;
    case 'report_processing':
    case 'report_ready':
      return 5;
    case 'completed':
      return 6;
    default:
      return 0;
  }
}

export function flowLabel(flow: ServiceRequest['flow']): string {
  if (flow === 'verify_report') return 'Verify report';
  if (flow === 'explain_report') return 'Explain report';
  return 'Get it done';
}

export function extractAreaFromAddress(address: string, city: string): string {
  const parts = address.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length > 1) return parts[parts.length - 1] || city;
  return city;
}
