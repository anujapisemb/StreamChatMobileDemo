import axios from 'axios';
import { ApiClient, listExamples } from '@/services';
import { authStore } from '@/store/authStore';
import { secureStorage } from '@/utils/secureStorage';

/**
 * Stubs axios' network adapter so the real interceptors in ApiClient run end to end.
 * Must happen inside jest.mock (before ApiClient's axios.create() copies the defaults).
 * Read mockAdapter.mock.calls[n][0] to assert on the outgoing request config.
 */
const mockAdapter = jest.fn();
jest.mock('axios', () => {
  const actual = jest.requireActual('axios');
  (actual.default ?? actual).defaults.adapter = (config: unknown) => mockAdapter(config);
  return actual;
});

const ok = (data: unknown) => ({ data: { data, message: '', success: true }, status: 200, headers: {}, config: {} });
/** Adapter impl that rejects like a real HTTP error — the request config is attached so the 401 retry path runs. */
const fail =
  (status: number, data: unknown = {}) =>
  (config: never) =>
    Promise.reject(
      new axios.AxiosError('fail', undefined, config, undefined, {
        status,
        data,
        headers: {},
        statusText: '',
        config,
      }),
    );

describe('ApiClient', () => {
  beforeEach(() => {
    secureStorage.clearAll();
    mockAdapter.mockReset();
  });

  it('unwraps response.data.data', async () => {
    mockAdapter.mockResolvedValue(ok({ id: 1 }));
    await expect(ApiClient.get('/x')).resolves.toEqual({ id: 1 });
  });

  it('attaches the bearer token when logged in', async () => {
    authStore.setToken('abc');
    mockAdapter.mockResolvedValue(ok(null));

    await ApiClient.get('/x');

    expect(mockAdapter.mock.calls[0][0].headers.Authorization).toBe('Bearer abc');
  });

  it('normalizes errors to ApiError using the server message', async () => {
    mockAdapter.mockImplementation(fail(400, { message: 'Bad input' }));
    await expect(ApiClient.post('/x', {})).rejects.toEqual({ message: 'Bad input', status: 400 });
  });

  it('clears the session on 403', async () => {
    authStore.setToken('abc');
    mockAdapter.mockImplementation(fail(403));

    await expect(ApiClient.get('/x')).rejects.toMatchObject({ status: 403 });
    expect(authStore.isAuthenticated()).toBe(false);
  });

  it('clears the session when a 401 cannot be refreshed', async () => {
    authStore.setToken('abc'); // no refresh token → refresh fails
    mockAdapter.mockImplementation(fail(401));

    await expect(ApiClient.get('/x')).rejects.toBeDefined();
    expect(authStore.isAuthenticated()).toBe(false);
  });

  describe('token refresh', () => {
    const REFRESH_URL = '/api/v1/auth/refresh';
    const session = { accessToken: 'new', refreshToken: 'new-refresh', expiresIn: 60 };
    const refreshCalls = () => mockAdapter.mock.calls.filter(([config]) => config.url.endsWith(REFRESH_URL));

    /** Accepts only the 'new' token; `onRefresh` answers the refresh call. */
    const serve = (onRefresh: (config: never) => unknown) =>
      mockAdapter.mockImplementation((config) => {
        if (config.url.endsWith(REFRESH_URL)) return onRefresh(config as never);
        if (config.headers.Authorization !== 'Bearer new') return fail(401)(config as never);
        return Promise.resolve(config.url.endsWith('/examples') ? { ...ok(null), data: [] } : ok('done'));
      });

    beforeEach(() => authStore.setToken('old', 'old-refresh'));

    it('sends one refresh for requests made through both clients', async () => {
      serve(() => Promise.resolve({ ...ok(null), data: session }));

      const [first, second, examples] = await Promise.all([
        ApiClient.get('/a'),
        ApiClient.get('/b'),
        listExamples({ throwOnError: true }),
      ]);

      expect([first, second, examples.data]).toEqual(['done', 'done', []]);
      expect(refreshCalls()).toHaveLength(1);
      // Otherwise iOS writes the responses, tokens included, to an unencrypted cache file.
      mockAdapter.mock.calls.forEach(([config]) => expect(config.headers['Cache-Control']).toBe('no-store'));
      expect(authStore.getToken()).toBe('new');
      expect(authStore.getRefreshToken()).toBe('new-refresh');
    });

    it('signs out when the server rejects the refresh token', async () => {
      serve(fail(401));
      await expect(ApiClient.get('/a')).rejects.toMatchObject({ status: 401 });
      expect(authStore.isAuthenticated()).toBe(false);
    });

    it('keeps the session when the refresh call itself fails', async () => {
      serve(fail(500));
      await expect(ApiClient.get('/a')).rejects.toMatchObject({ status: 500 });
      expect(authStore.getToken()).toBe('old');
    });
  });
});
