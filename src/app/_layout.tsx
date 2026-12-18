/**
 * src/app/_layout.tsx — Root Stack Layout
 *
 * The top-level layout for expo-router. Responsibilities:
 *  - Bootstrap i18n on first render
 *  - Wrap the app in SafeAreaProvider
 *  - Define the root Stack navigator with theming applied to headers
 */
import '../i18n'; // ← side-effect import: initialises i18next before any screen renders

import React, { useEffect, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider as ReduxProvider } from 'react-redux';
import { useThemeColors } from '@/hooks/useThemeColors';
import { ToastProvider } from '@/providers/ToastProvider';
import { store } from '@/redux/app/store';

// Keep the native splash screen visible until Poppins has finished loading.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout(): React.ReactElement | null {
  const { colors, isDark } = useThemeColors();

  // require() is the standard Metro asset-loading pattern for local fonts — not ESM-importable.
  /* eslint-disable @typescript-eslint/no-require-imports */
  const [fontsLoaded, fontError] = useFonts({
    'Poppins-Regular': require('../../assets/fonts/Poppins-Regular.ttf'),
    'Poppins-Medium': require('../../assets/fonts/Poppins-Medium.ttf'),
    'Poppins-SemiBold': require('../../assets/fonts/Poppins-SemiBold.ttf'),
    'Poppins-Bold': require('../../assets/fonts/Poppins-Bold.ttf'),
  });
  /* eslint-enable @typescript-eslint/no-require-imports */

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  const dynamicStyles = useMemo(
    () =>
      StyleSheet.create({
        content: {
          backgroundColor: colors.background,
        },
      }),
    [colors.background],
  );

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    // GestureHandlerRootView must be the outermost native-gesture boundary
    <GestureHandlerRootView style={styles.fill}>
      <ReduxProvider store={store}>
        <SafeAreaProvider>
          <ToastProvider>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <Stack
              screenOptions={{
                headerShown: false,
                // iOS 27 needs view-controller-based status bars, so react-native-screens owns the style there
                // and its default follows the system theme, not the in-app Dark Mode toggle.
                statusBarStyle: isDark ? 'light' : 'dark',
                contentStyle: dynamicStyles.content,
                animation: 'fade',
              }}
            />
          </ToastProvider>
        </SafeAreaProvider>
      </ReduxProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
