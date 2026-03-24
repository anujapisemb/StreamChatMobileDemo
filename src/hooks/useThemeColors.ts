/**
 * useThemeColors
 *
 * Returns the correct color palette based on:
 *  1. User-persisted preference (stored in AsyncStorage)
 *  2. System color scheme (useColorScheme) as fallback
 *
 * Architecture decision: We avoid a custom ThemeProvider and instead
 * rely on Expo's built-in useColorScheme + AsyncStorage persistence.
 */
import { useCallback, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/Colors';
import type { ColorScheme } from '@/constants/Colors';
import { storage } from '@/utils/storage';

const THEME_STORAGE_KEY = '@theme_preference';

const themeListeners = new Set<(scheme: ColorScheme | null) => void>();

interface UseThemeColorsReturn {
  colors: (typeof Colors)[ColorScheme];
  colorScheme: ColorScheme;
  /** Manually toggle between light and dark — persists across app restarts. */
  toggleTheme: () => void;
  /** Set a specific theme — persists across app restarts. */
  setTheme: (scheme: ColorScheme) => void;
  isDark: boolean;
}

export function useThemeColors(): UseThemeColorsReturn {
  const systemScheme = useColorScheme() as ColorScheme | null;
  
  // Read from MMKV synchronously on initial render
  const [userScheme, setUserScheme] = useState<ColorScheme | null>(() => {
    const saved = storage.getString(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved as ColorScheme;
    }
    return null;
  });

  useEffect(() => {
    const listener = (scheme: ColorScheme | null) => {
      setUserScheme(scheme);
    };
    themeListeners.add(listener);
    return () => {
      themeListeners.delete(listener);
    };
  }, []);

  const activeScheme: ColorScheme = userScheme ?? systemScheme ?? 'light';

  const setTheme = useCallback((scheme: ColorScheme) => {
    setUserScheme(scheme);
    storage.set(THEME_STORAGE_KEY, scheme);
    themeListeners.forEach((listener) => listener(scheme));
  }, []);

  const toggleTheme = useCallback(() => {
    const next: ColorScheme = activeScheme === 'dark' ? 'light' : 'dark';
    setTheme(next);
  }, [activeScheme, setTheme]);

  return {
    colors: Colors[activeScheme],
    colorScheme: activeScheme,
    toggleTheme,
    setTheme,
    isDark: activeScheme === 'dark',
  };
}
