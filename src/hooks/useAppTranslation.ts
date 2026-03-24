/**
 * useAppTranslation
 *
 * Typed wrapper around react-i18next's useTranslation.
 * Persists the user's language choice to MMKV so it survives app restarts.
 *
 * Persistence flow:
 *   changeLanguage(lang)
 *     → i18n.changeLanguage(lang)   (updates UI immediately)
 *     → storage.set(key, lang)      (survives restart)
 *
 *   On next boot, src/i18n/index.ts reads the MMKV key before i18next.init()
 *   and passes it as the initial `lng` — so the correct language is active
 *   before the first render.
 */
import { useTranslation } from 'react-i18next';

import { storage } from '@/utils/storage';
import { LANGUAGE_STORAGE_KEY } from '@/i18n';
import type { SupportedLanguage } from '@/i18n/config';

export function useAppTranslation() {
  const { t, i18n } = useTranslation();

  const changeLanguage = (lang: SupportedLanguage): void => {
    i18n.changeLanguage(lang);          // immediate UI update
    storage.set(LANGUAGE_STORAGE_KEY, lang); // persist across restarts
  };

  return {
    t,
    i18n,
    language: i18n.language as SupportedLanguage,
    changeLanguage,
  };
}
