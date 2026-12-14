import { tokenStorage } from '@/services/configureApi';
import { authStore } from '@/store/authStore';
import { secureStorage } from '@/utils/secureStorage';

describe('tokenStorage', () => {
  beforeEach(() => secureStorage.clearAll());

  it('returns the session kept in authStore', () => {
    authStore.setToken('access', 'refresh', 123);
    expect(tokenStorage.getTokens()).toEqual({ accessToken: 'access', refreshToken: 'refresh', expiresAt: 123 });
  });

  it('returns null without a refresh token and leaves the session alone', () => {
    authStore.setToken('mock');
    expect(tokenStorage.getTokens()).toBeNull();
    expect(authStore.isAuthenticated()).toBe(true);
  });

  it('saves and clears through authStore, so subscribers are notified', () => {
    const listener = jest.fn();
    const unsubscribe = authStore.subscribe(listener);

    void tokenStorage.setTokens({ accessToken: 'a', refreshToken: 'r', expiresAt: 1 });
    void tokenStorage.clearTokens();

    expect(listener.mock.calls).toEqual([[true], [false]]);
    unsubscribe();
  });
});
