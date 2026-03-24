/**
 * src/i18n/index.ts
 *
 * Bootstraps i18next. Language priority (highest → lowest):
 *   1. User-persisted choice (MMKV)   ← survives app restarts ✓
 *   2. Device locale (expo-localization)
 *   3. DEFAULT_LANGUAGE fallback ('en')
 *
 * Import once at the app root (_layout.tsx) — side-effect only.
 */
import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { storage } from '@/utils/storage';
import { DEFAULT_LANGUAGE, isSupportedLanguage } from './config';
import de from './de.json';
import en from './en.json';

// ─── Storage key (exported so useAppTranslation writes to the same key) ───────
export const LANGUAGE_STORAGE_KEY = '@language_preference';

// ─── Translation resources ────────────────────────────────────────────────────
const resources = {
  en: { translation: en },
  de: { translation: de },
};

// ─── Resolve initial language (synchronous — MMKV has no async reads) ────────
const persistedLang = storage.getString(LANGUAGE_STORAGE_KEY);
const deviceLang    = getLocales()?.[0]?.languageCode ?? DEFAULT_LANGUAGE;

const initialLanguage: string =
  (persistedLang && isSupportedLanguage(persistedLang)) ? persistedLang :
  isSupportedLanguage(deviceLang)                       ? deviceLang    :
  DEFAULT_LANGUAGE;

// ─── Init ─────────────────────────────────────────────────────────────────────
i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: DEFAULT_LANGUAGE,
  compatibilityJSON: 'v4',
  interpolation: {
    escapeValue: false, // React already escapes values
  },
});

export default i18n;
export type { TFunction } from 'i18next';
