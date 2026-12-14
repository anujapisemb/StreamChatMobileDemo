/**
 * src/services/ApiClient.ts
 *
 * Axios-based HTTP client for endpoints the published API client (`./client`) does
 * not cover. No `fetch`/raw `axios` calls from ViewModels, thunks, or components.
 *
 * Tokens are read from `authStore`. On a 401 this asks the package's
 * `AuthenticationManager` to refresh, so both clients share a single refresh
 * request. If the server rejects the refresh token, or there is none, the
 * session is cleared; a failed refresh call alone does not sign the user out.
 * A 403 also clears the session. The `authStore.subscribe`-driven auth gate
 * then redirects to login, so this file never navigates.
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
import i18n from '@/i18n';
import type { ApiError, ApiResponse } from '@/models';
import { authStore } from '@/store/authStore';
import { AuthenticationManager } from './client';
import { API_BASE_URL, API_HEADERS } from './configureApi';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    ...API_HEADERS,
  },
  timeout: 20000,
});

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
      originalRequest._retry = true;
      try {
        await AuthenticationManager.refresh();
      } catch (refreshError) {
        // Still signed in with a refresh token: the refresh call itself failed, so keep the session.
        if (authStore.getRefreshToken()) return Promise.reject(refreshError);
        if (authStore.isAuthenticated()) authStore.clearToken();
        return Promise.reject(error);
      }
      return axiosInstance(originalRequest); // the request interceptor attaches the new token
    }

    if (status === 403) {
      authStore.clearToken();
    }

    return Promise.reject(error);
  },
);

/** Turns any request error into an `ApiError`. Also use it for calls made with the published client. */
export function toApiError(error: unknown): ApiError {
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
    throw toApiError(error);
  }
}

export const ApiClient = {
  get: <T>(url: string, params?: Record<string, unknown>): Promise<T> => request<T>('get', url, undefined, params),
  post: <T>(url: string, data?: unknown): Promise<T> => request<T>('post', url, data),
  put: <T>(url: string, data?: unknown): Promise<T> => request<T>('put', url, data),
  delete: <T>(url: string, data?: unknown): Promise<T> => request<T>('delete', url, data),
};
