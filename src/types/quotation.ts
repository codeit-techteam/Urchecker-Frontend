export type QuotationReview = {
  id: string;
  sourceType: 'pdf' | 'image' | 'manual';
  proposedWork: string[];
  matchingItems: string[];
  missingItems: string[];
  questionsToAsk: string[];
  summary: string;
  createdAt: string;
};
