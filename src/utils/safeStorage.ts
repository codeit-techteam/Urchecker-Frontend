import type { StateStorage } from 'zustand/middleware';

/**
 * Zustand storage that prefers AsyncStorage, but falls back to memory when
 * the native module is unavailable (mismatched Expo Go / web edge cases).
 */
const memory = new Map<string, string>();

const memoryStorage: StateStorage = {
  getItem: (name) => memory.get(name) ?? null,
  setItem: (name, value) => {
    memory.set(name, value);
  },
  removeItem: (name) => {
    memory.delete(name);
  },
};

let cached: StateStorage | null = null;

export function getSafeStorage(): StateStorage {
  if (cached) return cached;

  try {
    // Lazy require so a missing native module does not crash import time.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const AsyncStorage = require('@react-native-async-storage/async-storage').default as {
      getItem: (key: string) => Promise<string | null>;
      setItem: (key: string, value: string) => Promise<void>;
      removeItem: (key: string) => Promise<void>;
    };

    if (!AsyncStorage?.getItem) {
      cached = memoryStorage;
      return cached;
    }

    cached = {
      getItem: async (name) => {
        try {
          return await AsyncStorage.getItem(name);
        } catch {
          return memoryStorage.getItem(name);
        }
      },
      setItem: async (name, value) => {
        try {
          await AsyncStorage.setItem(name, value);
          memory.set(name, value);
        } catch {
          memoryStorage.setItem(name, value);
        }
      },
      removeItem: async (name) => {
        try {
          await AsyncStorage.removeItem(name);
          memory.delete(name);
        } catch {
          memoryStorage.removeItem(name);
        }
      },
    };
    return cached;
  } catch {
    cached = memoryStorage;
    return cached;
  }
}
