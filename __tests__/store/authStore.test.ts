import { authStore } from '@/store/authStore';
import { secureStorage } from '@/utils/secureStorage';
import { storage } from '@/utils/storage';

describe('authStore', () => {
  beforeEach(() => {
    storage.clearAll();
    secureStorage.clearAll();
  });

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

  it('keeps tokens out of the unencrypted store', () => {
    authStore.setToken('access', 'refresh', 123);

    expect(storage.getAllKeys()).toEqual([]);
    expect(authStore.getExpiresAt()).toBe(123);
  });

  it('moves tokens saved by an earlier version and keeps the other values', () => {
    jest.isolateModules(() => {
      const isolatedStorage = require('@/utils/storage').storage;
      isolatedStorage.set('@auth_token', 'old-access');
      isolatedStorage.set('@auth_refresh_token', 'old-refresh');
      isolatedStorage.set('@theme_preference', 'dark');
      const isolatedAuth = require('@/store/authStore').authStore;

      expect(isolatedAuth.getToken()).toBe('old-access');
      expect(isolatedAuth.getRefreshToken()).toBe('old-refresh');
      expect(isolatedStorage.getAllKeys()).toEqual(['@theme_preference']);
      expect(isolatedStorage.getString('@theme_preference')).toBe('dark');
    });
  });
});
