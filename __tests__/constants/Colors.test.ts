import { Colors } from '@/constants';

/** WCAG 2.1 relative luminance of a #RRGGBB colour. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const TEXT = 4.5; // WCAG AA, normal-size text
const ICON = 3; // WCAG AA, icons and other non-text

describe.each(['light', 'dark'] as const)('%s theme meets WCAG AA contrast', (theme) => {
  const c = Colors[theme];

  it.each([
    ['text', c.text, c.background],
    ['text', c.text, c.surface],
    ['textMuted', c.textMuted, c.background],
    ['textMuted', c.textMuted, c.surface],
    ['primary', c.primary, c.background],
    ['primary', c.primary, c.surface],
    ['primaryForeground on primary', c.primaryForeground, c.primary],
  ])('%s as text', (_name, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(TEXT);
  });

  it('tabIconDefault on the tab bar', () => {
    expect(contrast(c.tabIconDefault, c.tabBar)).toBeGreaterThanOrEqual(ICON);
  });
});
