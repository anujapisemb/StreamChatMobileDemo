/**
 * ForgotPassword.viewmodel.ts
 *
 * ViewModel for the Forgot Password screen.
 * Validates the email, requests a password reset, and tracks a success
 * state to show a confirmation message.
 *
 * DEMO SCREEN: rebuild it here, in the same folder, to your project's requirements.
 * TODO: Replace `mockForgotPassword` with the real API call, then remove it from src/mocks.
 */
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { useThemeColors } from '@/hooks/useThemeColors';
import { mockForgotPassword } from '@/mocks/auth.mock';

interface ForgotPasswordViewModel {
  email: string;
  emailError: string;
  isLoading: boolean;
  isSuccess: boolean;
  setEmail: (v: string) => void;
  handleSubmit: () => Promise<void>;
  handleGoToLogin: () => void;
  colors: ReturnType<typeof useThemeColors>['colors'];
  t: ReturnType<typeof useAppTranslation>['t'];
}

export function useForgotPasswordViewModel(): ForgotPasswordViewModel {
  const router = useRouter();
  const { colors } = useThemeColors();
  const { t } = useAppTranslation();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async () => {
    let eErr = '';

    if (!email.trim()) {
      eErr = t('auth.validation.emailRequired');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      eErr = t('auth.validation.emailInvalid');
    }

    setEmailError(eErr);
    if (eErr) return;

    setIsLoading(true);
    await mockForgotPassword();
    setIsLoading(false);
    setIsSuccess(true);
  };

  const handleGoToLogin = () => {
    router.back();
  };

  return {
    email,
    emailError,
    isLoading,
    isSuccess,
    setEmail,
    handleSubmit,
    handleGoToLogin,
    colors,
    t,
  };
}
