import { login, logout, refreshSession } from './generated/sdk.gen';
import type { AuthSession } from './generated/types.gen';

export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
  /** When the access token expires, in milliseconds since 1970. */
  expiresAt: number;
}

/** Where the app keeps its tokens. The package never stores them itself. */
export interface TokenStorage {
  getTokens(): Promise<StoredTokens | null> | StoredTokens | null;
  setTokens(tokens: StoredTokens): Promise<void> | void;
  clearTokens(): Promise<void> | void;
  /** Called after the server rejects the refresh token and the tokens are cleared. */
  onSessionExpired?(): Promise<void> | void;
}

let storage: TokenStorage | null = null;
let refreshInProgress: Promise<StoredTokens> | null = null;

export const AuthenticationManager = {
  setTokenStorage(next: TokenStorage): void {
    storage = next;
  },

  async login(email: string, password: string): Promise<AuthSession> {
    const { data } = await login({ body: { email, password }, throwOnError: true });
    await save(data);
    return data;
  },

  /** Clears the local session even if the server call fails. */
  async logout(): Promise<void> {
    if (await getStorage().getTokens()) {
      await logout({ throwOnError: true }).catch(() => undefined);
    }
    await getStorage().clearTokens();
  },

  async getAccessToken(): Promise<string | null> {
    return (await getStorage().getTokens())?.accessToken ?? null;
  },

  /** Calls made while a refresh is running share its result, so only one request is sent. */
  refresh(): Promise<StoredTokens> {
    refreshInProgress ??= refreshTokens().finally(() => {
      refreshInProgress = null;
    });
    return refreshInProgress;
  },
};

function getStorage(): TokenStorage {
  if (!storage) throw new Error('Call configureApiClient() before using the API client');
  return storage;
}

async function refreshTokens(): Promise<StoredTokens> {
  const current = await getStorage().getTokens();
  if (!current) throw new Error('No refresh token available');

  try {
    const { data } = await refreshSession({ body: { refreshToken: current.refreshToken }, throwOnError: true });
    return await save(data);
  } catch (error) {
    // Only a rejected refresh token ends the session. A timeout or a server error leaves it intact.
    const status = (error as { response?: { status?: number } }).response?.status;
    if (status === 401 || status === 403) {
      await getStorage().clearTokens();
      await getStorage().onSessionExpired?.();
    }
    throw error;
  }
}

async function save(session: AuthSession): Promise<StoredTokens> {
  const tokens: StoredTokens = {
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    expiresAt: Date.now() + session.expiresIn * 1000,
  };
  await getStorage().setTokens(tokens);
  return tokens;
}
