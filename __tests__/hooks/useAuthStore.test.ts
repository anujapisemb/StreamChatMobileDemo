import { act, renderHook } from '@testing-library/react-native';
import { useAuthStore } from '@/hooks/useAuthStore';
import { storage } from '@/utils/storage';

describe('useAuthStore', () => {
  beforeEach(() => storage.clearAll());

  it('re-renders on login and logout', async () => {
    const { result } = await renderHook(() => useAuthStore());
    expect(result.current.isAuthenticated).toBe(false);

    await act(async () => result.current.login('token'));
    expect(result.current.isAuthenticated).toBe(true);

    await act(async () => result.current.logout());
    expect(result.current.isAuthenticated).toBe(false);
  });
});
