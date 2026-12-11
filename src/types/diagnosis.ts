export type UrgencyLevel = 'low' | 'medium' | 'high' | 'critical';

export type DiagnosisCategory =
  | 'ceiling_leaks'
  | 'dampness'
  | 'wall_cracks'
  | 'bathroom_problems'
  | 'electrical_problems'
  | 'other';

export type QuestionType =
  | 'single'
  | 'multiple'
  | 'yes_no'
  | 'text'
  | 'image';

export type DiagnosisQuestionOption = {
  id: string;
  label: string;
  imageUrl?: string;
};

export type DiagnosisQuestion = {
  id: string;
  type: QuestionType;
  prompt: string;
  helperText?: string;
  required?: boolean;
  options?: DiagnosisQuestionOption[];
};

export type DiagnosisCategoryConfig = {
  id: DiagnosisCategory;
  title: string;
  description: string;
  icon: string;
  introVideoUrl?: string;
  referenceImages: string[];
  questions: DiagnosisQuestion[];
};

export type MediaAttachment = {
  id: string;
  uri: string;
  type: 'image' | 'video' | 'pdf';
  name?: string;
  mimeType?: string;
  size?: number;
};

export type DiagnosisAnswer = {
  questionId: string;
  value: string | string[] | boolean;
};

export type DiagnosisResult = {
  id: string;
  category: DiagnosisCategory;
  title: string;
  summary: string;
  likelyCause: string;
  urgency: UrgencyLevel;
  explanation: string;
  sources: string[];
  referenceImages: string[];
  recommendedSteps: string[];
  materials?: string[];
  safetyPrecautions?: string[];
  createdAt: string;
};

export type DiagnosisChatMessage = {
  id: string;
  role: 'assistant' | 'user' | 'system';
  content: string;
  createdAt: string;
  attachments?: MediaAttachment[];
};

export type CaseStatus =
  | 'draft'
  | 'pending_diagnosis'
  | 'diagnosed'
  | 'awaiting_expert'
  | 'expert_booked'
  | 'in_progress'
  | 'completed'
  | 'verified';

export type PropertyCase = {
  id: string;
  title: string;
  category: DiagnosisCategory;
  status: CaseStatus;
  urgency?: UrgencyLevel;
  description?: string;
  media: MediaAttachment[];
  answers: DiagnosisAnswer[];
  result?: DiagnosisResult;
  timeline: CaseTimelineEvent[];
  createdAt: string;
  updatedAt: string;
};

export type CaseTimelineEvent = {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  type: 'created' | 'diagnosis' | 'booking' | 'report' | 'verification' | 'note';
};
