import { act, renderHook } from '@testing-library/react-native';
import { Colors } from '@/constants/Colors';
import { useThemeColors } from '@/hooks/useThemeColors';
import { storage } from '@/utils/storage';

describe('useThemeColors', () => {
  beforeEach(() => storage.clearAll());

  it('toggles theme and persists the choice', async () => {
    const { result } = await renderHook(() => useThemeColors());
    const initial = result.current.colorScheme;

    await act(async () => result.current.toggleTheme());

    const next = initial === 'dark' ? 'light' : 'dark';
    expect(result.current.colorScheme).toBe(next);
    expect(result.current.colors).toEqual(Colors[next]);
    expect(storage.getString('@theme_preference')).toBe(next);
  });

  it('reads a persisted preference on mount', async () => {
    storage.set('@theme_preference', 'dark');
    const { result } = await renderHook(() => useThemeColors());
    expect(result.current.isDark).toBe(true);
  });
});
