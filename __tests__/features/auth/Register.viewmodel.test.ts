import { act, renderHook } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { useRegisterViewModel } from '@/features/auth/Register/Register.viewmodel';
import { authStore } from '@/store/authStore';
import { secureStorage } from '@/utils/secureStorage';

const mockRouter = useRouter();

describe('useRegisterViewModel', () => {
  beforeEach(() => {
    secureStorage.clearAll();
    // tz-safe: fake timers only skip the mock's 1s delay; no dates or timezones are involved.
    jest.useFakeTimers();
  });
  afterEach(() => jest.useRealTimers());

  async function submit(confirmPassword: string) {
    const { result } = await renderHook(() => useRegisterViewModel());
    await act(async () => {
      result.current.setName('Test User');
      result.current.setEmail('user@example.com');
      result.current.setPassword('secret123');
      result.current.setConfirmPassword(confirmPassword);
    });
    await act(async () => {
      const pending = result.current.handleRegister();
      jest.advanceTimersByTime(1000);
      await pending;
    });
    return result.current;
  }

  it('does not register when the passwords differ', async () => {
    const viewModel = await submit('different');

    expect(viewModel.confirmPasswordError).toBe(viewModel.t('auth.validation.passwordsNotMatch'));
    expect(authStore.isAuthenticated()).toBe(false);
  });

  it('registers, signs in and navigates home', async () => {
    await submit('secret123');

    expect(authStore.isAuthenticated()).toBe(true);
    expect(mockRouter.replace).toHaveBeenCalledWith('/(tabs)/home');
  });

  it('goes back to login', async () => {
    const { result } = await renderHook(() => useRegisterViewModel());
    result.current.handleGoToLogin();
    expect(mockRouter.back).toHaveBeenCalled();
  });
});
