/**
 * src/services/configureApi.ts
 *
 * The one place the API client is configured. Imported by ApiClient and the services barrel, so it has
 * always run before the first request.
 */
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { authStore } from '@/store/authStore';
import { logger } from '@/utils/logger';
import { configureApiClient, type TokenStorage } from './client';

export const API_BASE_URL = (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ?? '';

/**
 * Sent with every request by both clients. Without it, iOS saves responses, tokens included, to an unencrypted
 * cache file. Android has no such cache, and on web the header could fail a server's CORS check.
 */
export const API_HEADERS: Record<string, string> = Platform.OS === 'ios' ? { 'Cache-Control': 'no-store' } : {};

/** Lets the package read and write the session in `authStore`, which stays the only place it is kept. */
export const tokenStorage: TokenStorage = {
  getTokens: () => {
    const accessToken = authStore.getToken();
    const refreshToken = authStore.getRefreshToken();
    // The mock login has no refresh token, and the package only accepts a complete session.
    if (!accessToken || !refreshToken) return null;
    return { accessToken, refreshToken, expiresAt: authStore.getExpiresAt() ?? 0 };
  },
  setTokens: ({ accessToken, refreshToken, expiresAt }) => authStore.setToken(accessToken, refreshToken, expiresAt),
  // Notifies authStore's subscribers, which sends the user to the login screen.
  clearTokens: () => authStore.clearToken(),
};

configureApiClient({ baseUrl: API_BASE_URL, storage: tokenStorage, headers: API_HEADERS, logger });
