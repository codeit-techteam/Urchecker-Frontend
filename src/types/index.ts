export * from './building';
export * from './diagnosis';
export * from './lesson';
export * from './request';
export * from './report';
export * from './university';
export * from './chat';
export * from './user';
export * from './api';
export * from './quotation';
export * from './partner';

/** @deprecated Prefer PartnerInterestPayload from ./partner */
export type PartnerInterest = {
  fullName: string;
  mobile: string;
  city: string;
  category: import('./partner').PartnerCategory;
  yearsExperience: number;
};
