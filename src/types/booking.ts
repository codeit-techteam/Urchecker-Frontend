export type Expert = {
  id: string;
  name: string;
  title: string;
  rating: number;
  reviewCount: number;
  experienceYears: number;
  specialties: string[];
  city: string;
  avatarUrl?: string;
  bio: string;
  languages: string[];
  verified: boolean;
  inspectionFee: number;
};

export type TimeSlot = {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  available: boolean;
};

export type BookingStatus =
  | 'draft'
  | 'pending_payment'
  | 'confirmed'
  | 'scheduled'
  | 'completed'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type Booking = {
  id: string;
  expertId: string;
  expertName: string;
  caseId?: string;
  addressId: string;
  addressLabel: string;
  date: string;
  slotId: string;
  slotLabel: string;
  amount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  notes?: string;
  createdAt: string;
};

export type QuotationReview = {
  id: string;
  caseId?: string;
  sourceType: 'pdf' | 'image' | 'manual';
  proposedWork: string[];
  matchingItems: string[];
  missingItems: string[];
  questionsToAsk: string[];
  summary: string;
  createdAt: string;
};
