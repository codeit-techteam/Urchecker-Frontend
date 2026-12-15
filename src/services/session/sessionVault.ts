import { getSafeStorage } from '@/utils/safeStorage';
import { mockUser } from '@/mocks/user';
import { MOCK_REQUESTS } from '@/mocks/requests';
import {
  MOCK_SEED_CALLBACKS,
  MOCK_SEED_CONVERSATIONS,
} from '@/services/ask/ask.mock';
import { aiChatService } from '@/services/ask/ai-chat.service';
import { callbackService } from '@/services/ask/callback.service';
import { useAskStore } from '@/store/ask.store';
import { useBuildingStore } from '@/store/building.store';
import { useCallbackStore } from '@/store/callback.store';
import { useConversationStore } from '@/store/conversation.store';
import { useDiagnosisStore } from '@/store/diagnosisStore';
import { useLessonStore } from '@/store/lesson.store';
import { usePartnerStore } from '@/store/partner.store';
import { useQuoteStore } from '@/store/quote.store';
import { useReportStore } from '@/store/report.store';
import { useRequestStore, type DraftRequest } from '@/store/request.store';
import { useUniversityStore } from '@/store/university.store';
import type {
  Building,
  BuildingStage,
  BuildingType,
  CallbackBooking,
  CallbackTopic,
  ChatAttachment,
  Conversation,
  LessonProgress,
  ServiceRequest,
  UserProfile,
} from '@/types';
import type { CourseCertificate, DownloadedGuide, QuizAttemptResult, UniversityBadge } from '@/types';
import type { CourseFilter } from '@/services/university/course.service';

const VAULT_KEY = 'urchecker-session-vault';
const DEMO_PHONE = mockUser.phone;
const DEMO_COUNTRY = mockUser.countryCode;

export const GUEST_SESSION_KEY = 'guest';

type SelectedAnswer = 'yes' | 'no' | 'skip' | null;

type LessonSnapshot = {
  progressByLesson: Record<string, LessonProgress>;
  activeLessonId: string | null;
  selectedAnswers: Record<string, SelectedAnswer>;
};

type UniversitySnapshot = {
  selectedCategoryId: string | null;
  selectedFilter: CourseFilter;
  activeCourseId: string | null;
  activeLessonId: string | null;
  completedLessonIdsByCourse: Record<string, string[]>;
  courseProgressPercent: Record<string, number>;
  completedCourseIds: string[];
  quizResultsByLesson: Record<string, QuizAttemptResult>;
  certificatesByCourse: Record<string, CourseCertificate>;
  badges: UniversityBadge[];
  downloadedGuides: Record<string, DownloadedGuide>;
  recentGuideIds: string[];
  lastPlaybackByLesson: Record<string, number>;
};

type CallbackFormSnapshot = {
  topic: CallbackTopic | null;
  question: string;
  selectedSlotId: string | null;
  selectedSlotLabel: string | null;
  attachments: ChatAttachment[];
  contactNumber: string;
  sourceConversationId: string | null;
  lastBookedId: string | null;
};

export type SessionSnapshot = {
  buildings: Building[];
  activeBuildingId: string | null;
  selectedStage: BuildingStage;
  selectedType: BuildingType;
  requests: ServiceRequest[];
  draft: DraftRequest | null;
  pendingOtpMobile: string | null;
  lessons: LessonSnapshot;
  university: UniversitySnapshot;
  conversations: Conversation[];
  activeConversationId: string | null;
  callbacks: CallbackBooking[];
  callbackForm: CallbackFormSnapshot;
};

type SessionVault = {
  version: 1;
  initialized: boolean;
  activeKey: string;
  snapshots: Record<string, SessionSnapshot>;
  profiles: Record<string, UserProfile>;
};

const memoryVault: { current: SessionVault | null } = { current: null };
let vaultQueue: Promise<void> = Promise.resolve();
let autosaveTimer: ReturnType<typeof setTimeout> | null = null;
let autosaveStarted = false;
let sessionSwitching = false;

function withVaultLock<T>(work: () => Promise<T>): Promise<T> {
  const run = vaultQueue.then(work, work);
  vaultQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function profileKey(phone: string, countryCode = '+91'): string {
  return `${countryCode}:${phone.replace(/\D/g, '').slice(-10)}`;
}

export function sessionKeyForUser(userId: string): string {
  return `user:${userId}`;
}

export function userIdForPhone(phone: string, countryCode = '+91'): string {
  const digits = phone.replace(/\D/g, '').slice(-10);
  if (digits === DEMO_PHONE && countryCode === DEMO_COUNTRY) {
    return mockUser.id;
  }
  return `user_${countryCode.replace(/\D/g, '')}_${digits}`;
}

function emptyUniversity(): UniversitySnapshot {
  return {
    selectedCategoryId: null,
    selectedFilter: 'all',
    activeCourseId: null,
    activeLessonId: null,
    completedLessonIdsByCourse: {},
    courseProgressPercent: {},
    completedCourseIds: [],
    quizResultsByLesson: {},
    certificatesByCourse: {},
    badges: [],
    downloadedGuides: {},
    recentGuideIds: [],
    lastPlaybackByLesson: {},
  };
}

function emptyCallbackForm(): CallbackFormSnapshot {
  return {
    topic: null,
    question: '',
    selectedSlotId: null,
    selectedSlotLabel: null,
    attachments: [],
    contactNumber: '',
    sourceConversationId: null,
    lastBookedId: null,
  };
}

export function emptySessionSnapshot(): SessionSnapshot {
  return {
    buildings: [],
    activeBuildingId: null,
    selectedStage: 'plot',
    selectedType: 'home',
    requests: [],
    draft: null,
    pendingOtpMobile: null,
    lessons: {
      progressByLesson: {},
      activeLessonId: null,
      selectedAnswers: {},
    },
    university: emptyUniversity(),
    conversations: [],
    activeConversationId: null,
    callbacks: [],
    callbackForm: emptyCallbackForm(),
  };
}

function demoSessionSnapshot(): SessionSnapshot {
  return {
    ...emptySessionSnapshot(),
    requests: MOCK_REQUESTS.map((request) => ({ ...request })),
    conversations: MOCK_SEED_CONVERSATIONS.map((conversation) => ({
      ...conversation,
      messages: [...conversation.messages],
    })),
    callbacks: MOCK_SEED_CALLBACKS.map((callback) => ({ ...callback })),
  };
}

function emptyVault(): SessionVault {
  return {
    version: 1,
    initialized: false,
    activeKey: GUEST_SESSION_KEY,
    snapshots: { [GUEST_SESSION_KEY]: emptySessionSnapshot() },
    profiles: {},
  };
}

function snapshotHasPersonalData(snapshot: SessionSnapshot): boolean {
  return (
    snapshot.buildings.length > 0 ||
    snapshot.requests.length > 0 ||
    snapshot.conversations.length > 0 ||
    snapshot.callbacks.length > 0 ||
    Object.keys(snapshot.lessons.progressByLesson).length > 0 ||
    Object.keys(snapshot.university.completedLessonIdsByCourse).length > 0 ||
    snapshot.university.completedCourseIds.length > 0 ||
    Object.keys(snapshot.university.certificatesByCourse).length > 0
  );
}

async function readVault(): Promise<SessionVault> {
  if (memoryVault.current) return memoryVault.current;
  try {
    const raw = await getSafeStorage().getItem(VAULT_KEY);
    if (!raw) {
      memoryVault.current = emptyVault();
      return memoryVault.current;
    }
    const parsed = JSON.parse(raw) as Partial<SessionVault>;
    memoryVault.current = {
      ...emptyVault(),
      ...parsed,
      snapshots: parsed.snapshots ?? {},
      profiles: parsed.profiles ?? {},
    };
    return memoryVault.current;
  } catch {
    memoryVault.current = emptyVault();
    return memoryVault.current;
  }
}

async function writeVault(vault: SessionVault): Promise<void> {
  memoryVault.current = vault;
  await getSafeStorage().setItem(VAULT_KEY, JSON.stringify(vault));
}

export function captureSessionSnapshot(): SessionSnapshot {
  const buildings = useBuildingStore.getState();
  const requests = useRequestStore.getState();
  const lessons = useLessonStore.getState();
  const university = useUniversityStore.getState();
  const conversations = useConversationStore.getState();
  const callbacks = useCallbackStore.getState();

  return {
    buildings: buildings.buildings,
    activeBuildingId: buildings.activeBuildingId,
    selectedStage: buildings.selectedStage,
    selectedType: buildings.selectedType,
    requests: requests.requests,
    draft: requests.draft,
    pendingOtpMobile: requests.pendingOtpMobile,
    lessons: {
      progressByLesson: lessons.progressByLesson,
      activeLessonId: lessons.activeLessonId,
      selectedAnswers: lessons.selectedAnswers,
    },
    university: {
      selectedCategoryId: university.selectedCategoryId,
      selectedFilter: university.selectedFilter,
      activeCourseId: university.activeCourseId,
      activeLessonId: university.activeLessonId,
      completedLessonIdsByCourse: university.completedLessonIdsByCourse,
      courseProgressPercent: university.courseProgressPercent,
      completedCourseIds: university.completedCourseIds,
      quizResultsByLesson: university.quizResultsByLesson,
      certificatesByCourse: university.certificatesByCourse,
      badges: university.badges,
      downloadedGuides: university.downloadedGuides,
      recentGuideIds: university.recentGuideIds,
      lastPlaybackByLesson: university.lastPlaybackByLesson,
    },
    conversations: conversations.conversations,
    activeConversationId: conversations.activeConversationId,
    callbacks: callbacks.callbacks,
    callbackForm: {
      topic: callbacks.topic,
      question: callbacks.question,
      selectedSlotId: callbacks.selectedSlotId,
      selectedSlotLabel: callbacks.selectedSlotLabel,
      attachments: callbacks.attachments,
      contactNumber: callbacks.contactNumber,
      sourceConversationId: callbacks.sourceConversationId,
      lastBookedId: callbacks.lastBookedId,
    },
  };
}

function resetEphemeralState(): void {
  useAskStore.getState().clearDraft();
  useReportStore.getState().resetReportFlow();
  useDiagnosisStore.getState().resetFlow();
  usePartnerStore.getState().resetForm();
  useQuoteStore.setState({
    acceptingRequestId: null,
    lastAcceptedQuote: null,
    error: null,
  });
}

export function applySessionSnapshot(snapshot: SessionSnapshot): void {
  useBuildingStore.setState({
    buildings: snapshot.buildings,
    activeBuildingId: snapshot.activeBuildingId,
    selectedStage: snapshot.selectedStage,
    selectedType: snapshot.selectedType,
  });
  useRequestStore.setState({
    requests: snapshot.requests,
    draft: snapshot.draft,
    pendingOtpMobile: snapshot.pendingOtpMobile,
    otpRequestId: null,
    isSubmitting: false,
    isVerifying: false,
    lastError: null,
  });
  useLessonStore.setState({
    progressByLesson: snapshot.lessons.progressByLesson,
    activeLessonId: snapshot.lessons.activeLessonId,
    selectedAnswers: snapshot.lessons.selectedAnswers,
    currentSlide: 0,
    videoProgress: 0,
    isVideoCompleted: false,
  });
  useUniversityStore.setState({
    ...snapshot.university,
  });
  useConversationStore.setState({
    conversations: snapshot.conversations,
    activeConversationId: snapshot.activeConversationId,
    pendingAttachments: [],
    isSending: false,
    isTyping: false,
    sendError: null,
  });
  useCallbackStore.setState({
    callbacks: snapshot.callbacks,
    ...snapshot.callbackForm,
    availableSlots: [],
    isLoadingSlots: false,
    isBooking: false,
    bookError: null,
  });

  aiChatService.clearCache();
  aiChatService.hydrateConversations(snapshot.conversations);
  callbackService.clearCache();
  callbackService.hydrate(snapshot.callbacks);
  resetEphemeralState();
}

function fallbackSnapshotFor(key: string): SessionSnapshot {
  if (key === sessionKeyForUser(mockUser.id)) {
    return demoSessionSnapshot();
  }
  return emptySessionSnapshot();
}

export async function persistActiveSession(): Promise<void> {
  await withVaultLock(async () => {
    if (sessionSwitching) return;
    const vault = await readVault();
    if (!vault.initialized) return;
    vault.snapshots[vault.activeKey] = captureSessionSnapshot();
    await writeVault(vault);
  });
}

export function startSessionAutosave(): void {
  if (autosaveStarted) return;
  autosaveStarted = true;
  const schedule = () => {
    if (sessionSwitching) return;
    if (autosaveTimer) clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => {
      void persistActiveSession();
    }, 250);
  };
  useBuildingStore.subscribe(schedule);
  useRequestStore.subscribe(schedule);
  useLessonStore.subscribe(schedule);
  useUniversityStore.subscribe(schedule);
  useConversationStore.subscribe(schedule);
  useCallbackStore.subscribe(schedule);
}

export async function switchSession(nextKey: string, options?: { claimGuest?: boolean }): Promise<void> {
  await withVaultLock(async () => {
    sessionSwitching = true;
    try {
    const vault = await readVault();
    vault.snapshots[vault.activeKey] = captureSessionSnapshot();

    let next = vault.snapshots[nextKey];
    if (!next) {
      if (
        options?.claimGuest &&
        vault.activeKey === GUEST_SESSION_KEY &&
        snapshotHasPersonalData(vault.snapshots[GUEST_SESSION_KEY] ?? emptySessionSnapshot())
      ) {
        next = vault.snapshots[GUEST_SESSION_KEY] ?? emptySessionSnapshot();
        vault.snapshots[GUEST_SESSION_KEY] = emptySessionSnapshot();
      } else {
        next = fallbackSnapshotFor(nextKey);
      }
    }

    vault.snapshots[nextKey] = next;
    vault.activeKey = nextKey;
    vault.initialized = true;
    await writeVault(vault);
    applySessionSnapshot(next);
    } finally {
      sessionSwitching = false;
    }
  });
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  await withVaultLock(async () => {
    const vault = await readVault();
    vault.profiles[profileKey(profile.phone, profile.countryCode)] = profile;
    await writeVault(vault);
  });
}

export async function loadProfile(
  phone: string,
  countryCode = '+91',
): Promise<UserProfile | null> {
  return withVaultLock(async () => {
    const vault = await readVault();
    return vault.profiles[profileKey(phone, countryCode)] ?? null;
  });
}

export async function moveProfilePhone(
  previous: UserProfile,
  nextPhone: string,
  nextCountryCode: string,
): Promise<void> {
  await withVaultLock(async () => {
    const vault = await readVault();
    delete vault.profiles[profileKey(previous.phone, previous.countryCode)];
    vault.profiles[profileKey(nextPhone, nextCountryCode)] = {
      ...previous,
      phone: nextPhone,
      countryCode: nextCountryCode,
    };
    await writeVault(vault);
  });
}

export async function deleteUserSession(user: UserProfile): Promise<void> {
  await withVaultLock(async () => {
    sessionSwitching = true;
    try {
      const vault = await readVault();
      const key = sessionKeyForUser(user.id);
      delete vault.snapshots[key];
      delete vault.profiles[profileKey(user.phone, user.countryCode)];
      if (vault.activeKey === key) {
        vault.activeKey = GUEST_SESSION_KEY;
        vault.snapshots[GUEST_SESSION_KEY] = emptySessionSnapshot();
        applySessionSnapshot(vault.snapshots[GUEST_SESSION_KEY]);
      }
      vault.initialized = true;
      await writeVault(vault);
    } finally {
      sessionSwitching = false;
    }
  });
}

function persistHydrated(store: { persist?: { hasHydrated: () => boolean } }): boolean {
  return store.persist?.hasHydrated?.() ?? true;
}

export async function waitForSessionStores(): Promise<void> {
  const started = Date.now();
  await new Promise<void>((resolve) => {
    const tick = () => {
      const ready =
        persistHydrated(useBuildingStore) &&
        persistHydrated(useRequestStore) &&
        persistHydrated(useLessonStore) &&
        persistHydrated(useUniversityStore) &&
        persistHydrated(useConversationStore) &&
        persistHydrated(useCallbackStore);
      if (ready || Date.now() - started > 2500) {
        resolve();
        return;
      }
      setTimeout(tick, 40);
    };
    tick();
  });
}

export async function reconcileSessionWithAuth(input: {
  isAuthenticated: boolean;
  user: UserProfile | null;
}): Promise<void> {
  await waitForSessionStores();
  await withVaultLock(async () => {
    const vault = await readVault();
    const expectedKey =
      input.isAuthenticated && input.user
        ? sessionKeyForUser(input.user.id)
        : GUEST_SESSION_KEY;

    if (!vault.initialized) {
      if (input.isAuthenticated && input.user) {
        const current = captureSessionSnapshot();
        vault.snapshots[expectedKey] =
          input.user.id === mockUser.id && !snapshotHasPersonalData(current)
            ? demoSessionSnapshot()
            : current;
        vault.snapshots[GUEST_SESSION_KEY] =
          vault.snapshots[GUEST_SESSION_KEY] ?? emptySessionSnapshot();
        vault.profiles[profileKey(input.user.phone, input.user.countryCode)] = input.user;
      } else {
        // Logged-out leftovers must not stay visible as another account's data.
        vault.snapshots[GUEST_SESSION_KEY] = emptySessionSnapshot();
        applySessionSnapshot(vault.snapshots[GUEST_SESSION_KEY]);
      }
      vault.activeKey = expectedKey;
      vault.initialized = true;
      await writeVault(vault);
      if (input.isAuthenticated && input.user) {
        applySessionSnapshot(vault.snapshots[expectedKey]);
      }
      return;
    }

    if (vault.activeKey !== expectedKey) {
      vault.snapshots[vault.activeKey] = captureSessionSnapshot();
      const next = vault.snapshots[expectedKey] ?? fallbackSnapshotFor(expectedKey);
      vault.snapshots[expectedKey] = next;
      vault.activeKey = expectedKey;
      await writeVault(vault);
      applySessionSnapshot(next);
      return;
    }

    applySessionSnapshot(vault.snapshots[expectedKey] ?? fallbackSnapshotFor(expectedKey));
  });
}
