/**
 * Home.viewmodel.ts
 *
 * ViewModel layer for the Home screen.
 * Encapsulates all state and business logic — the View should only call
 * hooks from this file, never manage state itself.
 */
import { useState, useEffect } from 'react';

import { useThemeColors } from '@/hooks/useThemeColors';
import { useAppTranslation } from '@/hooks/useAppTranslation';

interface HomeViewModel {
  userName: string;
  greeting: string;
  subtitle: string;
  description: string;
  colors: ReturnType<typeof useThemeColors>['colors'];
  t: ReturnType<typeof useAppTranslation>['t'];
}

export function useHomeViewModel(): HomeViewModel {
  const { colors } = useThemeColors();
  const { t } = useAppTranslation();

  // In a real app this would come from auth/user store
  const [userName] = useState('Developer');

  const greeting = t('home.greeting', { name: userName });
  console.log("🚀 ~ useHomeViewModel ~ greeting:", greeting)
  const subtitle = t('home.subtitle');
  const description = t('home.description');

  return {
    userName,
    greeting,
    subtitle,
    description,
    colors,
    t,
  };
}
