import { formatDate, formatEuros } from '@/utils/format';

describe('format', () => {
  it('writes dates in the app language', () => {
    expect(formatDate('2026-12-02', 'en')).toBe('2 December 2026');
    expect(formatDate('2026-12-02', 'de')).toBe('2. Dezember 2026');
  });

  it('writes euro amounts in the app language', () => {
    expect(formatEuros(12.5, 'en')).toBe('€12.50');
    expect(formatEuros(12.5, 'de')).toBe('12,50\u00a0€');
  });
});
