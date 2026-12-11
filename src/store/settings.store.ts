import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getSafeStorage } from '@/utils/safeStorage';
import type { AppSettings } from '@/types';

type SettingsState = AppSettings & {
  setLanguage: (language: AppSettings['language']) => void;
  setNotification: (key: keyof AppSettings['notifications'], value: boolean) => void;
  setLessonSetting: (key: keyof AppSettings['lessons'], value: boolean) => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: 'en',
      notifications: {
        requestUpdates: true,
        newChecks: true,
        university: true,
        whatsappUpdates: false,
      },
      lessons: {
        captionsAlwaysOn: true,
        wifiOnlyVideos: false,
        dataSaver: true,
      },
      setLanguage: (language) => set({ language }),
      setNotification: (key, value) =>
        set((s) => ({ notifications: { ...s.notifications, [key]: value } })),
      setLessonSetting: (key, value) =>
        set((s) => ({ lessons: { ...s.lessons, [key]: value } })),
    }),
    {
      name: 'urchecker-settings',
      storage: createJSONStorage(() => getSafeStorage()),
    },
  ),
);
