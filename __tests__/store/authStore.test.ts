import { authStore } from '@/store/authStore';
import { storage } from '@/utils/storage';

describe('authStore', () => {
  beforeEach(() => storage.clearAll());

  it('is unauthenticated by default', () => {
    expect(authStore.isAuthenticated()).toBe(false);
    expect(authStore.getToken()).toBeUndefined();
  });

  it('setToken persists tokens and notifies subscribers', () => {
    const listener = jest.fn();
    const unsubscribe = authStore.subscribe(listener);

    authStore.setToken('access', 'refresh');

    expect(authStore.getToken()).toBe('access');
    expect(authStore.getRefreshToken()).toBe('refresh');
    expect(authStore.isAuthenticated()).toBe(true);
    expect(listener).toHaveBeenCalledWith(true);
    unsubscribe();
  });

  it('clearToken removes tokens and notifies subscribers', () => {
    authStore.setToken('access', 'refresh');
    const listener = jest.fn();
    const unsubscribe = authStore.subscribe(listener);

    authStore.clearToken();

    expect(authStore.getToken()).toBeUndefined();
    expect(authStore.getRefreshToken()).toBeUndefined();
    expect(listener).toHaveBeenCalledWith(false);
    unsubscribe();
  });

  it('stops notifying after unsubscribe', () => {
    const listener = jest.fn();
    authStore.subscribe(listener)();

    authStore.setToken('access');

    expect(listener).not.toHaveBeenCalled();
  });
});
