import { create } from 'zustand';
import { aiService } from '@/services/ai/aiService';
import { generateId } from '@/utils/format';
import type {
  DiagnosisChatMessage,
  DiagnosisAnswer,
  DiagnosisCategory,
  DiagnosisResult,
  MediaAttachment,
} from '@/types';

type DiagnosisState = {
  selectedCategory: DiagnosisCategory | null;
  description: string;
  media: MediaAttachment[];
  answers: DiagnosisAnswer[];
  result: DiagnosisResult | null;
  messages: DiagnosisChatMessage[];
  followUpQuestions: string[];
  isAnalyzing: boolean;
  error: string | null;
  activeCaseId: string | null;
  setCategory: (category: DiagnosisCategory) => void;
  setDescription: (text: string) => void;
  addMedia: (items: MediaAttachment[]) => void;
  removeMedia: (id: string) => void;
  setAnswer: (answer: DiagnosisAnswer) => void;
  resetFlow: () => void;
  runAnalysis: () => Promise<DiagnosisResult>;
  sendChatMessage: (content: string) => Promise<void>;
};

export const useDiagnosisStore = create<DiagnosisState>((set, get) => ({
  selectedCategory: null,
  description: '',
  media: [],
  answers: [],
  result: null,
  messages: [],
  followUpQuestions: [],
  isAnalyzing: false,
  error: null,
  activeCaseId: null,

  setCategory: (category) => set({ selectedCategory: category }),

  setDescription: (text) => set({ description: text }),

  addMedia: (items) =>
    set((state) => ({ media: [...state.media, ...items].slice(0, 8) })),

  removeMedia: (id) =>
    set((state) => ({ media: state.media.filter((m) => m.id !== id) })),

  setAnswer: (answer) =>
    set((state) => {
      const others = state.answers.filter((a) => a.questionId !== answer.questionId);
      return { answers: [...others, answer] };
    }),

  resetFlow: () =>
    set({
      selectedCategory: null,
      description: '',
      media: [],
      answers: [],
      result: null,
      messages: [],
      followUpQuestions: [],
      isAnalyzing: false,
      error: null,
      activeCaseId: null,
    }),

  runAnalysis: async () => {
    set({ isAnalyzing: true, error: null });
    try {
      const { selectedCategory, description, answers, media } = get();
      const result = await aiService.analyzeProblem({
        category: selectedCategory || undefined,
        description,
        answers,
        media,
      });
      const followUps = await aiService.getFollowUpQuestions(
        selectedCategory || 'other'
      );
      const greeting: DiagnosisChatMessage = {
        id: generateId('msg'),
        role: 'assistant',
        content: `I've reviewed your case. ${result.summary} Ask me anything, or continue to the solution steps.`,
        createdAt: new Date().toISOString(),
      };
      set({
        result,
        followUpQuestions: followUps,
        messages: [greeting],
        isAnalyzing: false,
        activeCaseId: generateId('case'),
      });
      return result;
    } catch (e) {
      set({
        isAnalyzing: false,
        error: e instanceof Error ? e.message : 'Analysis failed',
      });
      throw e;
    }
  },

  sendChatMessage: async (content) => {
    const userMsg: DiagnosisChatMessage = {
      id: generateId('msg'),
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ messages: [...state.messages, userMsg] }));
    const reply = await aiService.chat({
      messages: get().messages,
      userMessage: content,
      caseId: get().activeCaseId || undefined,
    });
    set((state) => ({ messages: [...state.messages, reply] }));
  },
}));
