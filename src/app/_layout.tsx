/**
 * src/app/_layout.tsx — Root Stack Layout
 *
 * The top-level layout for expo-router. Responsibilities:
 *  - Bootstrap i18n on first render
 *  - Wrap the app in SafeAreaProvider
 *  - Define the root Stack navigator with theming applied to headers
 */
import '../i18n'; // ← side-effect import: initialises i18next before any screen renders

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useThemeColors } from '@/hooks/useThemeColors';
import { ToastProvider } from '@/providers/ToastProvider';

export default function RootLayout(): React.ReactElement {
  const { colors, isDark } = useThemeColors();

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
    // GestureHandlerRootView must be the outermost native-gesture boundary
    <GestureHandlerRootView style={styles.fill}>
      <SafeAreaProvider>
        <ToastProvider>
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: dynamicStyles.content,
              animation: 'fade',
            }}
          />
        </ToastProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
