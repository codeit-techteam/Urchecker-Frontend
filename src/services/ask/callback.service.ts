import { ENV } from '@/constants/config';
import { delay } from '@/utils/delay';
import { generateId } from '@/utils/format';
import {
  CallbackStatus,
  CallbackTopic,
  type CallbackBooking,
  type CallbackTimeSlot,
} from '@/types';

export type CreateCallbackInput = {
  customerId?: string;
  topic: CallbackTopic;
  question: string;
  preferredTimeSlotId: string;
  preferredTimeSlotLabel: string;
  preferredDate?: string;
  contactNumber: string;
  attachmentUrls?: string[];
  photoUri?: string;
  conversationId?: string;
};

const callbackDb = new Map<string, CallbackBooking>();

function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function makeSlot(
  id: string,
  label: string,
  dayOffset: number,
  startHour: number,
  endHour: number,
): CallbackTimeSlot {
  const base = startOfLocalDay(new Date());
  base.setDate(base.getDate() + dayOffset);
  const startAt = new Date(base);
  startAt.setHours(startHour, 0, 0, 0);
  const endAt = new Date(base);
  endAt.setHours(endHour, 0, 0, 0);
  const now = new Date();
  return {
    id,
    label,
    startAt: startAt.toISOString(),
    endAt: endAt.toISOString(),
    available: endAt.getTime() > now.getTime(),
  };
}

/** Mock development slots — replace with booking API when available */
export function buildMockAvailableSlots(): CallbackTimeSlot[] {
  return [
    makeSlot('today-16-18', 'Today 4–6 PM', 0, 16, 18),
    makeSlot('tomorrow-10-12', 'Tomorrow 10–12', 1, 10, 12),
    makeSlot('tomorrow-16-18', 'Tomorrow 4–6', 1, 16, 18),
  ];
}

export const TOPIC_OPTIONS: { topic: CallbackTopic; label: string }[] = [
  { topic: CallbackTopic.SOIL_TEST, label: 'Soil test' },
  { topic: CallbackTopic.CRACKS, label: 'Cracks' },
  { topic: CallbackTopic.REPORT, label: 'Report' },
  { topic: CallbackTopic.QUOTE, label: 'Quote' },
  { topic: CallbackTopic.OTHER, label: 'Other' },
];

export function topicLabel(topic: CallbackTopic | string): string {
  const found = TOPIC_OPTIONS.find((t) => t.topic === topic || t.label === topic);
  return found?.label ?? String(topic);
}

export function parseTopic(value: string): CallbackTopic {
  const byEnum = TOPIC_OPTIONS.find((t) => t.topic === value);
  if (byEnum) return byEnum.topic;
  const byLabel = TOPIC_OPTIONS.find(
    (t) => t.label.toLowerCase() === value.trim().toLowerCase(),
  );
  return byLabel?.topic ?? CallbackTopic.OTHER;
}

export const callbackService = {
  async getAvailableSlots(): Promise<CallbackTimeSlot[]> {
    if (ENV.useMockApi) {
      await delay(200);
      return buildMockAvailableSlots();
    }
    throw new Error('Callback slots API not configured');
  },

  async createCallback(input: CreateCallbackInput): Promise<CallbackBooking> {
    if (!ENV.useMockApi) {
      throw new Error('Callback booking API not configured');
    }
    await delay(900);
    const id = generateId('cb');
    const referenceId = `URC-${Date.now().toString().slice(-8)}`;
    const now = new Date().toISOString();
    const booking: CallbackBooking = {
      id,
      referenceId,
      customerId: input.customerId,
      topic: input.topic,
      topicLabel: topicLabel(input.topic),
      question: input.question.trim(),
      attachmentUrls: input.attachmentUrls,
      photoUri: input.photoUri ?? input.attachmentUrls?.[0],
      preferredDate: input.preferredDate,
      preferredTimeSlot: input.preferredTimeSlotId,
      slot: input.preferredTimeSlotLabel,
      contactNumber: input.contactNumber,
      mobile: input.contactNumber.replace(/\D/g, '').slice(-10),
      engineerName: 'Er. Vikram',
      status: CallbackStatus.BOOKED,
      createdAt: now,
      updatedAt: now,
    };
    callbackDb.set(id, booking);
    return booking;
  },

  async getCallbacks(customerId?: string): Promise<CallbackBooking[]> {
    await delay(100);
    return Array.from(callbackDb.values())
      .filter((c) => !customerId || !c.customerId || c.customerId === customerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getCallbackById(id: string): Promise<CallbackBooking | null> {
    await delay(80);
    return callbackDb.get(id) ?? null;
  },

  async cancelCallback(id: string): Promise<CallbackBooking | null> {
    const existing = callbackDb.get(id);
    if (!existing) return null;
    const updated: CallbackBooking = {
      ...existing,
      status: CallbackStatus.CANCELLED,
      updatedAt: new Date().toISOString(),
    };
    callbackDb.set(id, updated);
    return updated;
  },

  hydrate(items: CallbackBooking[]) {
    items.forEach((c) => callbackDb.set(c.id, c));
  },

  clearCache() {
    callbackDb.clear();
  },
};
