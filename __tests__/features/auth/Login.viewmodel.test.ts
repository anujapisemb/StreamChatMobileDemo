import { act, renderHook } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { useLoginViewModel } from '@/features/auth/Login/Login.viewmodel';
import { authStore } from '@/store/authStore';
import { secureStorage } from '@/utils/secureStorage';

// expo-router is mocked in jest.setup.ts — useRouter() returns the shared jest.fn() router.
const mockRouter = useRouter();

describe('useLoginViewModel', () => {
  beforeEach(() => {
    secureStorage.clearAll();
    // tz-safe: fake timers only skip the mock login's 1s setTimeout; no dates or timezones are involved.
    jest.useFakeTimers();
  });
  afterEach(() => jest.useRealTimers());

  it('shows required-field errors and does not log in', async () => {
    const { result } = await renderHook(() => useLoginViewModel());

    await act(() => result.current.handleLogin());

    expect(result.current.emailError).toBe(result.current.t('auth.validation.emailRequired'));
    expect(result.current.passwordError).toBe(result.current.t('auth.validation.passwordRequired'));
    expect(authStore.isAuthenticated()).toBe(false);
  });

  it('logs in with valid credentials and navigates home', async () => {
    const { result } = await renderHook(() => useLoginViewModel());
    await act(async () => {
      result.current.setEmail('user@example.com');
      result.current.setPassword('secret123');
    });

    await act(async () => {
      const pending = result.current.handleLogin();
      jest.advanceTimersByTime(1000);
      await pending;
    });

    expect(authStore.isAuthenticated()).toBe(true);
    expect(mockRouter.replace).toHaveBeenCalledWith('/(tabs)/home');
  });

  it('navigates to register', async () => {
    const { result } = await renderHook(() => useLoginViewModel());
    result.current.handleGoToRegister();
    expect(mockRouter.push).toHaveBeenCalledWith('/(auth)/register');
  });
});
