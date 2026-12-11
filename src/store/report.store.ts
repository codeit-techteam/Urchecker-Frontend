import { create } from 'zustand';
import type {
  ExplainOrVerifyChoice,
  HasReportChoice,
  NoReportAction,
  ReportJourney,
  ReportSelectedService,
  ReportStatus,
  UploadedReportDocument,
} from '@/types/report';

type ReportState = {
  reportStatus: ReportStatus;
  hasReport: HasReportChoice;
  noReportAction: NoReportAction;
  explainOrVerifyChoice: ExplainOrVerifyChoice;
  selectedService: ReportSelectedService | null;
  uploadedDocument: UploadedReportDocument | null;
  verificationStatus: 'idle' | 'mock_pending' | 'mock_submitted';
  customerId: string | null;
  buildingId: string | null;
  selectedCheckType: string | null;
  lessonId: string | null;
  requestJourney: ReportJourney | null;

  setHasReport: (value: HasReportChoice) => void;
  setNoReportAction: (value: NoReportAction) => void;
  setExplainOrVerifyChoice: (value: ExplainOrVerifyChoice) => void;
  setSelectedService: (service: ReportSelectedService | null) => void;
  setUploadedDocument: (doc: UploadedReportDocument | null) => void;
  clearUploadedDocument: () => void;
  setLessonContext: (params: {
    lessonId?: string | null;
    selectedCheckType?: string | null;
    buildingId?: string | null;
    customerId?: string | null;
  }) => void;
  setRequestJourney: (journey: ReportJourney | null) => void;
  setReportStatus: (status: ReportStatus) => void;
  markVerificationPending: () => void;
  resetReportFlow: () => void;
};

const initialState = {
  reportStatus: 'NOT_STARTED' as ReportStatus,
  hasReport: null as HasReportChoice,
  noReportAction: null as NoReportAction,
  explainOrVerifyChoice: null as ExplainOrVerifyChoice,
  selectedService: null as ReportSelectedService | null,
  uploadedDocument: null as UploadedReportDocument | null,
  verificationStatus: 'idle' as const,
  customerId: null as string | null,
  buildingId: null as string | null,
  selectedCheckType: null as string | null,
  lessonId: null as string | null,
  requestJourney: null as ReportJourney | null,
};

export const useReportStore = create<ReportState>((set) => ({
  ...initialState,

  setHasReport: (value) =>
    set({
      hasReport: value,
      reportStatus:
        value === 'yes'
          ? 'REPORT_AVAILABLE'
          : value === 'no'
            ? 'REPORT_NOT_AVAILABLE'
            : 'NOT_STARTED',
    }),

  setNoReportAction: (value) => set({ noReportAction: value }),

  setExplainOrVerifyChoice: (value) =>
    set({
      explainOrVerifyChoice: value,
      selectedService:
        value === 'explain_report'
          ? 'REPORT_EXPLANATION'
          : value === 'verify_report'
            ? 'EXPERT_VERIFICATION'
            : null,
      reportStatus:
        value === 'explain_report'
          ? 'PENDING_EXPLANATION'
          : value === 'verify_report'
            ? 'PENDING_VERIFICATION'
            : 'REPORT_AVAILABLE',
    }),

  setSelectedService: (service) => set({ selectedService: service }),

  setUploadedDocument: (doc) =>
    set({
      uploadedDocument: doc,
      reportStatus: doc ? 'DOCUMENT_SELECTED' : 'REPORT_AVAILABLE',
    }),

  clearUploadedDocument: () =>
    set({
      uploadedDocument: null,
      reportStatus: 'REPORT_AVAILABLE',
    }),

  setLessonContext: ({ lessonId, selectedCheckType, buildingId, customerId }) =>
    set((state) => ({
      lessonId: lessonId === undefined ? state.lessonId : lessonId,
      selectedCheckType:
        selectedCheckType === undefined ? state.selectedCheckType : selectedCheckType,
      buildingId: buildingId === undefined ? state.buildingId : buildingId,
      customerId: customerId === undefined ? state.customerId : customerId,
    })),

  setRequestJourney: (journey) => set({ requestJourney: journey }),

  setReportStatus: (status) => set({ reportStatus: status }),

  markVerificationPending: () =>
    set({
      verificationStatus: 'mock_pending',
      reportStatus: 'PENDING_VERIFICATION',
    }),

  resetReportFlow: () => set({ ...initialState }),
}));
