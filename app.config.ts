import type { ExpoConfig } from '@expo/config-types';

/**
 * app.config.ts — Expo config, resolved per environment flavor.
 *
 * The active flavor comes from the APP_ENV env var, which every `*:dev`/`*:qa`/...
 * script in package.json sets, and which each eas.json build profile sets via `env`.
 * Running a bare `expo start` (no APP_ENV) falls back to `dev`.
 *
 * A fork should change BASE_BUNDLE_ID, `slug`, `scheme`, the display names, and the
 * per-flavor API URLs below — everything else is boilerplate-generic.
 */

type Flavor = 'dev' | 'qa' | 'stage' | 'uat' | 'prod';

const DEFAULT_FLAVOR: Flavor = 'dev';
const FLAVOR = (process.env.APP_ENV as Flavor | undefined) ?? DEFAULT_FLAVOR;

const BASE_BUNDLE_ID = 'com.mindbowser.rn.expoboilerplate';

/**
 * Placeholder API URLs — replace per project. `prod` intentionally carries no
 * bundle-id suffix so it keeps the store-registered identifier; every other flavor
 * gets its own id so all five can be installed side by side on one device.
 */
const FLAVORS: Record<Flavor, { displayName: string; bundleSuffix: string; apiBaseUrl: string }> = {
  dev: {
    displayName: 'RN Boilerplate Dev',
    bundleSuffix: '.dev',
    apiBaseUrl: 'https://dev-api.example.com',
  },
  qa: {
    displayName: 'RN Boilerplate QA',
    bundleSuffix: '.qa',
    apiBaseUrl: 'https://qa-api.example.com',
  },
  stage: {
    displayName: 'RN Boilerplate Stage',
    bundleSuffix: '.stage',
    apiBaseUrl: 'https://stage-api.example.com',
  },
  uat: {
    displayName: 'RN Boilerplate UAT',
    bundleSuffix: '.uat',
    apiBaseUrl: 'https://uat-api.example.com',
  },
  prod: {
    displayName: 'RN Boilerplate',
    bundleSuffix: '',
    apiBaseUrl: 'https://api.example.com',
  },
};

const flavor = FLAVORS[FLAVOR] ?? FLAVORS[DEFAULT_FLAVOR];
const bundleId = `${BASE_BUNDLE_ID}${flavor.bundleSuffix}`;

export default (): ExpoConfig => ({
  name: flavor.displayName,
  slug: 'reactnative-expo-boilerplate-ts',
  version: '1.0.0',
  scheme: 'reactnative-expo-boilerplate-ts',
  orientation: 'default',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: {
    supportsTablet: true,
    bundleIdentifier: bundleId,
  },
  android: {
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    package: bundleId,
  },
  web: {
    bundler: 'metro',
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-localization',
    // Keeps the token encryption key out of Android backups. The app does not use Face ID.
    ['expo-secure-store', { faceIDPermission: false }],
    ['expo-splash-screen', { image: './assets/splash-icon.png', resizeMode: 'contain', backgroundColor: '#ffffff' }],
    [
      'expo-build-properties',
      {
        ios: {
          // Builds made with the iOS 27 SDK (Xcode 27) are terminated at launch unless the app adopts the
          // UIKit scene lifecycle. SDK 57 only supports it as this opt-in (needs expo >= 57.0.23).
          // Remove once on Expo SDK 58+, where the template includes scene support and this is a no-op.
          enableSceneSupport: true,
        },
      },
    ],
  ],
  experiments: { typedRoutes: true },
  extra: {
    apiBaseUrl: flavor.apiBaseUrl,
    appEnv: FLAVOR,
    eas: {
      // Fill this in by hand after running `eas init` once — it links the Expo
      // project and prints a projectId. EAS CLI can only auto-patch app.json,
      // not a .ts config, so it cannot write this for you.
      projectId: '',
    },
  },
});
