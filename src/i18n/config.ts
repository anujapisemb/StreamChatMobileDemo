/**
 * src/i18n/config.ts — Language Configuration (Single Source of Truth)
 *
 * This is the ONE place to add or remove a supported language.
 * Everything else derives from here automatically.
 *
 * ─── When adding a new language (e.g. Japanese) ───────────────────────────
 *
 *  1. Add the code to SUPPORTED_LANGUAGES below:
 *       export const SUPPORTED_LANGUAGES = ['en', 'de', 'ja'] as const;
 *
 *  2. Add its native display name to LANGUAGE_LABELS:
 *       ja: '日本語',
 *
 *  3. Create the translation file:
 *       src/i18n/ja.json
 *
 *  4. Import and register it in src/i18n/index.ts:
 *       import ja from './ja.json';
 *       resources: { ..., ja: { translation: ja } }
 *
 *  5. Mirror the change in app.config.ts (native build-time config):
 *       supportedLocales: { ios: ['en', 'de', 'ja'], android: [...] }
 *       Then run: npx expo prebuild (or rebuild the native app)
 *
 * ─── Native vs JS config ──────────────────────────────────────────────────
 *
 *  app.config.ts supportedLocales → build-time only → tells the OS which
 *    languages exist so it selects the right locale for getLocales().
 *
 *  This file → runtime → drives i18next init, type-safety, and Settings UI.
 *
 *  The two must stay in sync manually — the native config is baked in at
 *  build time and cannot be read at runtime.
 */

/** All languages the app supports. Derive everything else from this array. */
export const SUPPORTED_LANGUAGES = ['en', 'de'] as const;

/** Union type inferred from the array — no duplication needed elsewhere. */
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

/**
 * Fallback language used when:
 *  - No persisted preference exists
 *  - The device language is not in SUPPORTED_LANGUAGES
 */
export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

/**
 * Display names in each language's own script.
 * Used in the language picker so labels are always readable regardless of
 * the currently active language (e.g. a Japanese speaker can find 'English').
 */
export const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  en: 'English',
  de: 'Deutsch',
};

/** Type guard — narrows an arbitrary string to SupportedLanguage. */
export function isSupportedLanguage(lang: string): lang is SupportedLanguage {
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(lang);
}
