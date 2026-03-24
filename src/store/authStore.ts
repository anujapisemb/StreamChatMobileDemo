/**
 * src/store/authStore.ts
 *
 * Lightweight auth state backed by synchronous MMKV storage.
 * Follows the same subscriber pattern used in useThemeColors so any hook
 * that calls subscribe() re-renders automatically on login / logout.
 *
 * In production replace the mock token with a real JWT / session token.
 */
import { storage } from '@/utils/storage';

const AUTH_KEY = '@auth_token';

type AuthListener = (isAuthenticated: boolean) => void;

const authListeners = new Set<AuthListener>();

export const authStore = {
  /** Returns the stored auth token, or undefined if the user is not logged in. */
  getToken: (): string | undefined => storage.getString(AUTH_KEY),

  /** Persists the token and notifies all subscribers. */
  setToken: (token: string): void => {
    storage.set(AUTH_KEY, token);
    authListeners.forEach((l) => l(true));
  },

  /** Removes the token and notifies all subscribers. */
  clearToken: (): void => {
    storage.remove(AUTH_KEY);
    authListeners.forEach((l) => l(false));
  },

  /**
   * Synchronous auth check — safe to call at render time because MMKV is
   * entirely synchronous (no Promises or async bridge calls).
   */
  isAuthenticated: (): boolean => !!storage.getString(AUTH_KEY),

  /** Subscribe to auth state changes. Returns an unsubscribe function. */
  subscribe: (listener: AuthListener): (() => void) => {
    authListeners.add(listener);
    return () => authListeners.delete(listener);
  },
};
