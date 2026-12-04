import { DEFAULT_LANGUAGE, isSupportedLanguage, SUPPORTED_LANGUAGES } from '@/i18n/config';
import de from '@/i18n/de.json';
import en from '@/i18n/en.json';

const flattenKeys = (obj: object, prefix = ''): string[] =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? flattenKeys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );

describe('i18n config', () => {
  it('recognises supported languages only', () => {
    expect(isSupportedLanguage('en')).toBe(true);
    expect(isSupportedLanguage('xx')).toBe(false);
    expect(SUPPORTED_LANGUAGES).toContain(DEFAULT_LANGUAGE);
  });

  // Guards rule #2 in CLAUDE.md: every key added to en.json must exist in de.json too.
  it('en.json and de.json have the same keys', () => {
    expect(flattenKeys(de).sort()).toEqual(flattenKeys(en).sort());
  });
});
