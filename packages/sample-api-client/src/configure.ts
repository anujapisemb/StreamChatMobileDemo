import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { AuthenticationManager, type TokenStorage } from './AuthenticationManager';
import { client } from './generated/client.gen';

/** The app supplies this. Messages never contain tokens, request bodies or responses. */
export interface ApiClientLogger {
  debug(message: string, context?: Record<string, unknown>): void;
  info(message: string, context?: Record<string, unknown>): void;
  warn(message: string, context?: Record<string, unknown>): void;
  error(message: string, context?: Record<string, unknown>): void;
}

export interface ApiClientConfig {
  /** Server origin, e.g. https://dev-api.example.com. The paths already include /api/v1. */
  baseUrl: string;
  storage: TokenStorage;
  /** Milliseconds before a request fails. Default 20000. */
  timeout?: number;
  /** Sent with every request. */
  headers?: Record<string, string>;
  logger?: ApiClientLogger;
}

type RetryableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

// Sent without a token: these requests are how the app gets one.
const PUBLIC_PATHS = ['/auth/login', '/auth/refresh'];
// A 401 from these is final, so refreshing would not help.
const NO_REFRESH_PATHS = [...PUBLIC_PATHS, '/auth/logout'];

const matches = (url: string | undefined, paths: string[]): boolean =>
  paths.some((path) => url?.split('?')[0].endsWith(path));

let requestInterceptor: number | null = null;
let responseInterceptor: number | null = null;

/** Call once at app start. Calling it again replaces the previous configuration. */
export function configureApiClient({ baseUrl, storage, timeout = 20_000, headers, logger }: ApiClientConfig): void {
  AuthenticationManager.setTokenStorage(storage);
  client.setConfig({ baseURL: baseUrl, timeout, headers });

  const { interceptors } = client.instance;
  if (requestInterceptor !== null) interceptors.request.eject(requestInterceptor);
  if (responseInterceptor !== null) interceptors.response.eject(responseInterceptor);

  requestInterceptor = interceptors.request.use(async (config) => {
    if (matches(config.url, PUBLIC_PATHS)) return config;
    const token = await AuthenticationManager.getAccessToken();
    if (token) config.headers.set('Authorization', `Bearer ${token}`);
    return config;
  });

  responseInterceptor = interceptors.response.use(undefined, async (error: AxiosError) => {
    const config = error.config as RetryableConfig | undefined;
    if (!config || error.response?.status !== 401 || config._retried || matches(config.url, NO_REFRESH_PATHS)) {
      throw error;
    }

    logger?.info('Access token rejected, refreshing', { url: config.url });
    try {
      await AuthenticationManager.refresh();
    } catch (refreshError) {
      logger?.warn('Refresh failed', { url: config.url });
      throw refreshError;
    }

    config._retried = true;
    return client.instance.request(config);
  });
}
