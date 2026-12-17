import { act, renderHook } from '@testing-library/react-native';
import { useAuthStore } from '@/hooks/useAuthStore';
import { secureStorage } from '@/utils/secureStorage';

describe('useAuthStore', () => {
  beforeEach(() => secureStorage.clearAll());

  it('re-renders on login and logout', async () => {
    const { result } = await renderHook(() => useAuthStore());
    expect(result.current.isAuthenticated).toBe(false);

    await act(async () => result.current.login('token'));
    expect(result.current.isAuthenticated).toBe(true);

    await act(async () => result.current.logout());
    expect(result.current.isAuthenticated).toBe(false);
  });
});
