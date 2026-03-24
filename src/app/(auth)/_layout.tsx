/**
 * src/app/(auth)/_layout.tsx — Pre-Auth Stack Layout
 *
 * Defines the stack navigator for all unauthenticated screens:
 *   Login → Register
 *   Login → ForgotPassword
 *
 * Headers are hidden; each screen manages its own back navigation.
 */
import { Stack } from 'expo-router';
import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useThemeColors } from '@/hooks/useThemeColors';

export default function AuthLayout(): React.ReactElement {
  const { colors } = useThemeColors();

  const dynamicStyles = useMemo(
    () =>
      StyleSheet.create({
        content: {
          backgroundColor: colors.background,
        },
      }),
    [colors.background]
  );

  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: dynamicStyles.content,
          animation: 'slide_from_right',
        }}
      />
    </SafeAreaProvider>
  );
}
