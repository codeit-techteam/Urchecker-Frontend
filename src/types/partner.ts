export type PartnerCategory = 'engineer' | 'firm' | 'testing_agency' | 'lab';

export type PartnerApplicationStatus =
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'rejected';

export type PartnerInterestPayload = {
  fullName: string;
  mobile: string;
  city: string;
  category: PartnerCategory;
  yearsExperience: number;
  /** Optional fields reserved for future expansion */
  organizationName?: string;
  qualification?: string;
  serviceAreas?: string[];
  certifications?: string[];
};

export type PartnerApplication = {
  id: string;
  fullName: string;
  mobileNumber: string;
  city: string;
  partnerType: PartnerCategory;
  yearsOfExperience: number;
  status: PartnerApplicationStatus;
  submittedAt: string;
  organizationName?: string;
  qualification?: string;
  serviceAreas?: string[];
  certifications?: string[];
};
