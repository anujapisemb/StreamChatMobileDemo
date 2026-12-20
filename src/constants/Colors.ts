/**
 * App color palette for light and dark themes.
 * Used via useThemeColors() hook — do not import directly in components.
 */
export const Colors = {
  light: {
    background: '#F8F9FA',
    surface: '#FFFFFF',
    // #6366F1 was 4.2:1 on the background, under WCAG AA's 4.5:1 for text.
    primary: '#4F46E5',
    primaryForeground: '#FFFFFF',
    secondary: '#F1F5F9',
    secondaryForeground: '#334155',
    text: '#0F172A',
    textMuted: '#64748B',
    border: '#E2E8F0',
    danger: '#EF4444',
    dangerForeground: '#FFFFFF',
    success: '#22C55E',
    warning: '#F59E0B',
    tabBar: '#FFFFFF',
    tabBarBorder: '#E2E8F0',
    // #94A3B8 was 2.6:1 on the tab bar, under the 3:1 minimum for icons.
    tabIconDefault: '#64748B',
    tabIconSelected: '#4F46E5',
    /** Scrim behind modals and blocking loaders. */
    overlay: 'rgba(0,0,0,0.55)',
    /** Text placed directly on `overlay`. */
    overlayForeground: '#FFFFFF',
    shadow: '#000000',
  },
  dark: {
    background: '#0F172A',
    surface: '#1E293B',
    primary: '#818CF8',
    primaryForeground: '#0F172A',
    secondary: '#1E293B',
    secondaryForeground: '#CBD5E1',
    text: '#F1F5F9',
    textMuted: '#94A3B8',
    border: '#334155',
    danger: '#F87171',
    dangerForeground: '#FFFFFF',
    success: '#4ADE80',
    warning: '#FBBF24',
    tabBar: '#1E293B',
    tabBarBorder: '#334155',
    tabIconDefault: '#64748B',
    tabIconSelected: '#818CF8',
    overlay: 'rgba(0,0,0,0.55)',
    overlayForeground: '#FFFFFF',
    shadow: '#000000',
  },
} as const;

export type ColorScheme = 'light' | 'dark';
export type ThemeColors = typeof Colors.light;
