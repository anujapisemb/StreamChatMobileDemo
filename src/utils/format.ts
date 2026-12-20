/**
 * Dates and amounts, written the way the app language writes them.
 */
import type { SupportedLanguage } from '@/i18n/config';

/** en-GB gives "2 December 2026"; plain "en" would give "December 2, 2026". */
const LOCALES: Record<SupportedLanguage, string> = { en: 'en-GB', de: 'de-DE' };

/** @param date Calendar date, `YYYY-MM-DD`. Formatted in UTC so the day never shifts with the device's time zone. */
export function formatDate(date: string, language: SupportedLanguage): string {
  return new Intl.DateTimeFormat(LOCALES[language], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date));
}

export function formatEuros(amount: number, language: SupportedLanguage): string {
  return new Intl.NumberFormat(LOCALES[language], { style: 'currency', currency: 'EUR' }).format(amount);
}

/** Time of day, e.g. "14:05", in the device's time zone. */
export function formatTime(date: Date | string, language: SupportedLanguage): string {
  return new Intl.DateTimeFormat(LOCALES[language], { hour: '2-digit', minute: '2-digit' }).format(new Date(date));
}
