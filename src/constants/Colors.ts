/**
 * App color palette for light and dark themes.
 * Used via useThemeColors() hook — do not import directly in components.
 */
export const Colors = {
  light: {
    background: '#F8F9FA',
    surface: '#FFFFFF',
    primary: '#6366F1',
    primaryForeground: '#FFFFFF',
    secondary: '#F1F5F9',
    secondaryForeground: '#334155',
    text: '#0F172A',
    textMuted: '#64748B',
    border: '#E2E8F0',
    danger: '#EF4444',
    success: '#22C55E',
    warning: '#F59E0B',
    tabBar: '#FFFFFF',
    tabBarBorder: '#E2E8F0',
    tabIconDefault: '#94A3B8',
    tabIconSelected: '#6366F1',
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
    success: '#4ADE80',
    warning: '#FBBF24',
    tabBar: '#1E293B',
    tabBarBorder: '#334155',
    tabIconDefault: '#64748B',
    tabIconSelected: '#818CF8',
  },
} as const;

export type ColorScheme = 'light' | 'dark';
export type ThemeColors = typeof Colors.light;
