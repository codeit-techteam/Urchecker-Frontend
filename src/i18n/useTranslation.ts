import { useMemo } from 'react';
import { useSettingsStore } from '@/store';
import { getDictionary, type TranslationTree } from './index';

export function useTranslation(): {
  t: TranslationTree;
  language: 'en' | 'hi';
} {
  const language = useSettingsStore((s) => s.language);
  const t = useMemo(() => getDictionary(language), [language]);
  return { t, language };
}
