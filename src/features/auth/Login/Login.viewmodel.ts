/**
 * Login.viewmodel.ts
 *
 * ViewModel for the Login screen.
 * Owns all form state and validation, and signs the user in.
 * The View must never manage state directly.
 *
 * DEMO SCREEN: rebuild it here, in the same folder, to your project's requirements.
 * TODO: Replace `mockLogin` with the real API call, then remove it from src/mocks.
 */
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { useThemeColors } from '@/hooks/useThemeColors';
import { mockLogin } from '@/mocks/auth.mock';
import { authStore } from '@/store/authStore';

interface LoginViewModel {
  email: string;
  password: string;
  emailError: string;
  passwordError: string;
  isLoading: boolean;
  setEmail: (v: string) => void;
  setPassword: (v: string) => void;
  handleLogin: () => Promise<void>;
  handleGoToRegister: () => void;
  handleGoToForgotPassword: () => void;
  colors: ReturnType<typeof useThemeColors>['colors'];
  t: ReturnType<typeof useAppTranslation>['t'];
}

export function useLoginViewModel(): LoginViewModel {
  const router = useRouter();
  const { colors } = useThemeColors();
  const { t } = useAppTranslation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    let valid = true;
    let eErr = '';
    let pErr = '';

    if (!email.trim()) {
      eErr = t('auth.validation.emailRequired');
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      eErr = t('auth.validation.emailInvalid');
      valid = false;
    }

    if (!password) {
      pErr = t('auth.validation.passwordRequired');
      valid = false;
    } else if (password.length < 6) {
      pErr = t('auth.validation.passwordMinLength');
      valid = false;
    }

    setEmailError(eErr);
    setPasswordError(pErr);

    if (!valid) return;

    setIsLoading(true);
    const { accessToken } = await mockLogin();
    authStore.setToken(accessToken);
    router.replace('/(tabs)/home');
    setIsLoading(false);
  };

  const handleGoToRegister = () => {
    router.push('/(auth)/register');
  };

  const handleGoToForgotPassword = () => {
    router.push('/(auth)/forgot-password');
  };

  return {
    email,
    password,
    emailError,
    passwordError,
    isLoading,
    setEmail,
    setPassword,
    handleLogin,
    handleGoToRegister,
    handleGoToForgotPassword,
    colors,
    t,
  };
}
