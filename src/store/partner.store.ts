import { create } from 'zustand';
import { partnerService } from '@/services/partners/partner.service';
import type { PartnerApplication, PartnerCategory, PartnerInterestPayload } from '@/types/partner';

type PartnerState = {
  fullName: string;
  mobile: string;
  city: string;
  category: PartnerCategory;
  yearsExperience: number;
  isSubmitting: boolean;
  lastSubmission: PartnerApplication | null;
  error: string | null;
  setField: <K extends keyof PartnerInterestPayload>(
    key: K,
    value: PartnerInterestPayload[K],
  ) => void;
  setCategory: (category: PartnerCategory) => void;
  setYears: (years: number) => void;
  resetForm: () => void;
  submit: () => Promise<PartnerApplication | null>;
  clearError: () => void;
};

const initialForm = {
  fullName: '',
  mobile: '',
  city: '',
  category: 'engineer' as PartnerCategory,
  yearsExperience: 5,
};

export const usePartnerStore = create<PartnerState>((set, get) => ({
  ...initialForm,
  isSubmitting: false,
  lastSubmission: null,
  error: null,

  setField: (key, value) => {
    if (key === 'category') {
      set({ category: value as PartnerCategory });
      return;
    }
    if (key === 'yearsExperience') {
      set({ yearsExperience: value as number });
      return;
    }
    if (key === 'fullName') set({ fullName: String(value) });
    if (key === 'mobile') set({ mobile: String(value) });
    if (key === 'city') set({ city: String(value) });
  },

  setCategory: (category) => set({ category }),
  setYears: (yearsExperience) => set({ yearsExperience }),

  resetForm: () => set({ ...initialForm, error: null }),

  submit: async () => {
    const { fullName, mobile, city, category, yearsExperience, isSubmitting } = get();
    if (isSubmitting) return null;

    set({ isSubmitting: true, error: null });
    try {
      const application = await partnerService.submitInterest({
        fullName,
        mobile,
        city,
        category,
        yearsExperience,
      });
      set({ isSubmitting: false, lastSubmission: application });
      return application;
    } catch (e) {
      set({
        isSubmitting: false,
        error: e instanceof Error ? e.message : 'Submission failed',
      });
      return null;
    }
  },

  clearError: () => set({ error: null }),
}));
