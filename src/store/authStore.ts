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
const REFRESH_TOKEN_KEY = '@auth_refresh_token';

type AuthListener = (isAuthenticated: boolean) => void;

const authListeners = new Set<AuthListener>();

export const authStore = {
  /** Returns the stored auth token, or undefined if the user is not logged in. */
  getToken: (): string | undefined => storage.getString(AUTH_KEY),

  /** Returns the stored refresh token, or undefined if none is set. */
  getRefreshToken: (): string | undefined => storage.getString(REFRESH_TOKEN_KEY),

  /** Persists the refresh token without notifying subscribers (not itself an auth-state change). */
  setRefreshToken: (token: string): void => {
    storage.set(REFRESH_TOKEN_KEY, token);
  },

  /** Persists the access token (and optionally the refresh token) and notifies all subscribers. */
  setToken: (token: string, refreshToken?: string): void => {
    storage.set(AUTH_KEY, token);
    if (refreshToken) {
      storage.set(REFRESH_TOKEN_KEY, refreshToken);
    }
    authListeners.forEach((l) => l(true));
  },

  /** Removes the access and refresh tokens and notifies all subscribers. */
  clearToken: (): void => {
    storage.remove(AUTH_KEY);
    storage.remove(REFRESH_TOKEN_KEY);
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
