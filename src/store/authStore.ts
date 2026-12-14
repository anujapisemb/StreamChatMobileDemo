/**
 * src/store/authStore.ts
 *
 * Lightweight auth state backed by encrypted, synchronous storage (secureStorage).
 * Follows the same subscriber pattern used in useThemeColors so any hook
 * that calls subscribe() re-renders automatically on login / logout.
 *
 * In production replace the mock token with a real JWT / session token.
 */
import { secureStorage } from '@/utils/secureStorage';
import { eraseRemovedValues, storage } from '@/utils/storage';

const AUTH_KEY = '@auth_token';
const REFRESH_TOKEN_KEY = '@auth_refresh_token';
const EXPIRES_AT_KEY = '@auth_expires_at';

const TOKENS_MOVED_KEY = '@auth_tokens_moved';

/**
 * Earlier versions kept tokens unencrypted in `storage`. Runs once per install: moves them, then erases the old
 * copies. It erases even when there is no token to move, because signing out used to leave it readable on disk.
 */
function moveUnencryptedTokens(): void {
  if (secureStorage === storage) return; // web uses the same store for both
  if (secureStorage.getString(TOKENS_MOVED_KEY)) return;

  [AUTH_KEY, REFRESH_TOKEN_KEY].forEach((key) => {
    const token = storage.getString(key);
    if (token) secureStorage.set(key, token);
    storage.remove(key);
  });
  eraseRemovedValues();
  secureStorage.set(TOKENS_MOVED_KEY, 'yes');
}

moveUnencryptedTokens();

type AuthListener = (isAuthenticated: boolean) => void;

const authListeners = new Set<AuthListener>();

export const authStore = {
  /** Returns the stored auth token, or undefined if the user is not logged in. */
  getToken: (): string | undefined => secureStorage.getString(AUTH_KEY),

  /** Returns the stored refresh token, or undefined if none is set. */
  getRefreshToken: (): string | undefined => secureStorage.getString(REFRESH_TOKEN_KEY),

  /** Persists the refresh token without notifying subscribers (not itself an auth-state change). */
  setRefreshToken: (token: string): void => {
    secureStorage.set(REFRESH_TOKEN_KEY, token);
  },

  /** When the access token expires (ms since 1970), or undefined if the server did not say. */
  getExpiresAt: (): number | undefined => secureStorage.getNumber(EXPIRES_AT_KEY),

  /** Persists the access token (and optionally the refresh token and expiry) and notifies all subscribers. */
  setToken: (token: string, refreshToken?: string, expiresAt?: number): void => {
    secureStorage.set(AUTH_KEY, token);
    if (refreshToken) {
      secureStorage.set(REFRESH_TOKEN_KEY, refreshToken);
    }
    if (expiresAt === undefined) {
      secureStorage.remove(EXPIRES_AT_KEY);
    } else {
      secureStorage.set(EXPIRES_AT_KEY, expiresAt);
    }
    authListeners.forEach((l) => l(true));
  },

  /** Removes the access and refresh tokens and notifies all subscribers. */
  clearToken: (): void => {
    secureStorage.remove(AUTH_KEY);
    secureStorage.remove(REFRESH_TOKEN_KEY);
    secureStorage.remove(EXPIRES_AT_KEY);
    authListeners.forEach((l) => l(false));
  },

  /**
   * Synchronous auth check — safe to call at render time because MMKV is
   * entirely synchronous (no Promises or async bridge calls).
   */
  isAuthenticated: (): boolean => !!secureStorage.getString(AUTH_KEY),

  /** Subscribe to auth state changes. Returns an unsubscribe function. */
  subscribe: (listener: AuthListener): (() => void) => {
    authListeners.add(listener);
    return () => authListeners.delete(listener);
  },
};
