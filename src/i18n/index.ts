import { en, type TranslationTree } from './en';
import { hi } from './hi';

export type AppLanguage = 'en' | 'hi';

const dictionaries: Record<AppLanguage, TranslationTree> = { en, hi };

export function getDictionary(language: AppLanguage): TranslationTree {
  return dictionaries[language] ?? en;
}

export type { TranslationTree };
export { en, hi };
