/**
 * src/services/ApiClient.ts
 *
 * Axios-based HTTP client. All network calls in the app should go through
 * this — no `fetch`/raw `axios` calls from ViewModels, thunks, or components.
 *
 * Auth token handling is delegated entirely to `authStore` (src/store/authStore.ts):
 * this file never touches MMKV directly. On a 401, concurrent requests are
 * queued behind a single in-flight token refresh and replayed once it
 * resolves (the classic axios refresh-token-queue pattern). On a 403, or a
 * failed refresh, the session is cleared via `authStore.clearToken()` — the
 * existing `authStore.subscribe`-driven auth gate handles redirecting to
 * login reactively, so this file never navigates directly.
 *
 * Errors are normalized into `ApiError` and thrown/rejected — this file does
 * NOT show toasts itself (useToast() is context-based and can't be called
 * from module-level interceptor code). Catch the error in the calling
 * ViewModel/thunk and show a toast there, the same way Login.viewmodel.ts
 * already owns its own error handling.
 */
import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
  Method,
} from 'axios';
import Constants from 'expo-constants';
import i18n from '@/i18n';
import type { ApiError, ApiResponse } from '@/models';
import { authStore } from '@/store/authStore';
import { Endpoints } from './Endpoints';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const BASE_URL = (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ?? '';

const axiosInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

let isRefreshing = false;
let failedQueue: { resolve: (token: string) => void; reject: (error: unknown) => void }[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((request) => {
    if (token) {
      request.resolve(token);
    } else {
      request.reject(error);
    }
  });
  failedQueue = [];
};

// Attach the access token to every request.
axiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = authStore.getToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;

    if (status === 401 && originalRequest && !originalRequest._retry) {
      if (!isRefreshing) {
        isRefreshing = true;
        originalRequest._retry = true;
        try {
          const newToken = await refreshAccessToken();
          authStore.setToken(newToken);
          processQueue(null, newToken);
          originalRequest.headers.set('Authorization', `Bearer ${newToken}`);
          return axiosInstance(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError);
          authStore.clearToken();
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest._retry = true;
        originalRequest.headers.set('Authorization', `Bearer ${token}`);
        return axiosInstance(originalRequest);
      });
    }

    if (status === 403) {
      authStore.clearToken();
    }

    return Promise.reject(error);
  },
);

// TODO: replace with a real refresh endpoint once the backend exists.
async function refreshAccessToken(): Promise<string> {
  const refreshToken = authStore.getRefreshToken();
  if (!refreshToken) {
    throw new Error('No refresh token found');
  }

  // Use the bare axios instance (not axiosInstance) to avoid re-triggering this interceptor.
  const response = await axios.post<ApiResponse<{ token: string }>>(`${BASE_URL}${Endpoints.Auth.refresh}`, {
    refreshToken,
  });
  return response.data.data.token;
}

function normalizeError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const message =
      (error.response?.data as { message?: string } | undefined)?.message ??
      (error.code === 'ECONNABORTED' ? i18n.t('network.timeout.error') : undefined) ??
      (status === 401 ? i18n.t('network.unauthorized.error') : undefined) ??
      (status && status >= 500 ? i18n.t('network.server.error') : undefined) ??
      i18n.t('network.generic.error');
    return { message, status };
  }
  return { message: i18n.t('network.generic.error') };
}

async function request<T>(
  method: Method,
  url: string,
  data?: unknown,
  params?: Record<string, unknown>,
  config?: AxiosRequestConfig,
): Promise<T> {
  try {
    const response = await axiosInstance.request<ApiResponse<T>>({ method, url, data, params, ...config });
    return response.data.data;
  } catch (error) {
    throw normalizeError(error);
  }
}

export const ApiClient = {
  get: <T>(url: string, params?: Record<string, unknown>): Promise<T> => request<T>('get', url, undefined, params),
  post: <T>(url: string, data?: unknown): Promise<T> => request<T>('post', url, data),
  put: <T>(url: string, data?: unknown): Promise<T> => request<T>('put', url, data),
  delete: <T>(url: string, data?: unknown): Promise<T> => request<T>('delete', url, data),
};
