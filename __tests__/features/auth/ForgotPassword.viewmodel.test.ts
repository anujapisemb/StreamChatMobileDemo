import { act, renderHook } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { useForgotPasswordViewModel } from '@/features/auth/ForgotPassword/ForgotPassword.viewmodel';

const mockRouter = useRouter();

describe('useForgotPasswordViewModel', () => {
  // tz-safe: fake timers only skip the mock's 1s delay; no dates or timezones are involved.
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  async function submit(email: string) {
    const { result } = await renderHook(() => useForgotPasswordViewModel());
    await act(async () => result.current.setEmail(email));
    await act(async () => {
      const pending = result.current.handleSubmit();
      jest.advanceTimersByTime(1000);
      await pending;
    });
    return result.current;
  }

  it('shows an error for an invalid email', async () => {
    const viewModel = await submit('not-an-email');

    expect(viewModel.emailError).toBe(viewModel.t('auth.validation.emailInvalid'));
    expect(viewModel.isSuccess).toBe(false);
  });

  it('shows the success state after a valid request', async () => {
    const viewModel = await submit('user@example.com');

    expect(viewModel.isSuccess).toBe(true);
    expect(viewModel.isLoading).toBe(false);
  });

  it('goes back to login', async () => {
    const { result } = await renderHook(() => useForgotPasswordViewModel());
    result.current.handleGoToLogin();
    expect(mockRouter.back).toHaveBeenCalled();
  });
});
