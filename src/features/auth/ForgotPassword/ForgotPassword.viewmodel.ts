/**
 * ForgotPassword.viewmodel.ts
 *
 * ViewModel for the Forgot Password screen.
 * Validates the email, performs a mock reset request, and tracks a success
 * state to show a confirmation message.
 *
 * TODO: Replace the mock `handleSubmit` body with a real API call.
 */
import { useState } from 'react';
import { useRouter } from 'expo-router';

import { useThemeColors } from '@/hooks/useThemeColors';
import { useAppTranslation } from '@/hooks/useAppTranslation';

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
    // TODO: Replace with real password reset API call
    await new Promise<void>((resolve) => setTimeout(resolve, 1000));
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
