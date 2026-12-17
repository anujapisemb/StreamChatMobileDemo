/**
 * Register.viewmodel.ts
 *
 * ViewModel for the Register screen.
 * Validates all four fields and registers the user.
 *
 * DEMO SCREEN: rebuild it here, in the same folder, to your project's requirements.
 * TODO: Replace `mockRegister` with the real API call, then remove it from src/mocks.
 */
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useAppTranslation } from '@/hooks/useAppTranslation';
import { useThemeColors } from '@/hooks/useThemeColors';
import { mockRegister } from '@/mocks/auth.mock';
import { authStore } from '@/store/authStore';

interface RegisterViewModel {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  nameError: string;
  emailError: string;
  passwordError: string;
  confirmPasswordError: string;
  isLoading: boolean;
  setName: (v: string) => void;
  setEmail: (v: string) => void;
  setPassword: (v: string) => void;
  setConfirmPassword: (v: string) => void;
  handleRegister: () => Promise<void>;
  handleGoToLogin: () => void;
  colors: ReturnType<typeof useThemeColors>['colors'];
  t: ReturnType<typeof useAppTranslation>['t'];
}

export function useRegisterViewModel(): RegisterViewModel {
  const router = useRouter();
  const { colors } = useThemeColors();
  const { t } = useAppTranslation();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    let valid = true;
    let nErr = '';
    let eErr = '';
    let pErr = '';
    let cErr = '';

    if (!name.trim()) {
      nErr = t('auth.validation.nameRequired');
      valid = false;
    }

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

    if (!confirmPassword) {
      cErr = t('auth.validation.confirmPasswordRequired');
      valid = false;
    } else if (password && confirmPassword !== password) {
      cErr = t('auth.validation.passwordsNotMatch');
      valid = false;
    }

    setNameError(nErr);
    setEmailError(eErr);
    setPasswordError(pErr);
    setConfirmPasswordError(cErr);

    if (!valid) return;

    setIsLoading(true);
    const { accessToken } = await mockRegister();
    authStore.setToken(accessToken);
    router.replace('/(tabs)/home');
    setIsLoading(false);
  };

  const handleGoToLogin = () => {
    router.back();
  };

  return {
    name,
    email,
    password,
    confirmPassword,
    nameError,
    emailError,
    passwordError,
    confirmPasswordError,
    isLoading,
    setName,
    setEmail,
    setPassword,
    setConfirmPassword,
    handleRegister,
    handleGoToLogin,
    colors,
    t,
  };
}
