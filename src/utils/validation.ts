import { z } from 'zod';

export const indianMobileSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number');

export const otpSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'Enter the 6-digit OTP');

export const loginSchema = z.object({
  countryCode: z.string().min(1),
  phone: indianMobileSchema,
});

export const profileSetupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z
    .string()
    .trim()
    .email('Enter a valid email')
    .optional()
    .or(z.literal('')),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1, 'Label is required'),
  line1: z.string().trim().min(3, 'Address is required'),
  line2: z.string().optional(),
  landmark: z.string().optional(),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().min(2, 'State is required'),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
});

export const diagnosisTextSchema = z.object({
  description: z
    .string()
    .trim()
    .min(10, 'Please describe the problem in at least 10 characters'),
});

export const quotationManualSchema = z.object({
  contractorName: z.string().trim().min(2, 'Contractor name is required'),
  proposedWork: z.string().trim().min(10, 'Describe the proposed work'),
  notes: z.string().optional(),
});

export const requestFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name'),
  mobile: indianMobileSchema,
  email: z.string().trim().email('Enter a valid email'),
  city: z.string().trim().min(2, 'Select your city'),
  address: z.string().trim().min(3, 'Enter your site address'),
  pinCode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
  checkType: z.string().min(1, 'Select a check'),
  preferredTime: z.enum(['morning', 'afternoon', 'evening']),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type ProfileSetupFormValues = z.infer<typeof profileSetupSchema>;
export type AddressFormValues = z.infer<typeof addressSchema>;
export type DiagnosisTextFormValues = z.infer<typeof diagnosisTextSchema>;
export type QuotationManualFormValues = z.infer<typeof quotationManualSchema>;
export type RequestFormValues = z.infer<typeof requestFormSchema>;
