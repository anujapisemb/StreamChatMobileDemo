import axios from 'axios';
import { ApiClient } from '@/services';
import { authStore } from '@/store/authStore';
import { storage } from '@/utils/storage';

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
    storage.clearAll();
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
});
