import { ACTIVE_REQUEST_STATUSES, REQUEST_STATUS_LABELS } from '@/types/request';
import type { RequestStatus, ServiceRequest } from '@/types';

export const REQUEST_CITIES = ['Gurugram', 'Delhi', 'Noida', 'Faridabad'] as const;

export const CHECK_OPTIONS = [
  {
    checkType: 'soil_test',
    checkTitle: '1. SOIL TEST',
    label: '1. Soil test · Before you build',
    episode: 1,
  },
  {
    checkType: 'under_plot',
    checkTitle: "2. WHAT'S UNDER YOUR PLOT?",
    label: "2. What's under your plot · Before you build",
    episode: 2,
  },
  {
    checkType: 'design_safe',
    checkTitle: '3. IS YOUR DESIGN SAFE?',
    label: '3. Is your design safe? · During build',
    episode: 3,
  },
  {
    checkType: 'verify_report',
    checkTitle: 'SOIL REPORT VERIFY',
    label: 'Verify a report I have',
    episode: undefined,
  },
  {
    checkType: 'explain_report',
    checkTitle: 'SOIL REPORT EXPLAIN',
    label: 'Explain a report I have',
    episode: undefined,
  },
] as const;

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
    const day = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }).toUpperCase();
    return `VISIT ${day}`;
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
  return d
    .toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    .toUpperCase();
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
  if (flow === 'verify_report') return 'VERIFY REPORT';
  if (flow === 'explain_report') return 'EXPLAIN REPORT';
  return 'GET IT DONE';
}

export function extractAreaFromAddress(address: string, city: string): string {
  const parts = address.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length > 1) return parts[parts.length - 1] || city;
  return city;
}
