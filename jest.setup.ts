/**
 * Global test setup — runs after the jest-expo preset, before every test file.
 * All package mocks live here (jest.mock calls are hoisted above the imports below).
 */
import 'react-native-gesture-handler/jestSetup';

// Initialise i18next once so `t()` returns real English copy in tests.
import '@/i18n';

// MMKV is a native module — replace it with an in-memory Map exposing the same sync API.
// Call `storage.clearAll()` in beforeEach when a test needs a clean slate.
jest.mock('react-native-mmkv', () => {
  const store = new Map<string, string | number | boolean>();
  return {
    createMMKV: () => ({
      set: (key: string, value: string | number | boolean) => {
        store.set(key, value);
      },
      getString: (key: string) => store.get(key) as string | undefined,
      getBoolean: (key: string) => store.get(key) as boolean | undefined,
      getNumber: (key: string) => store.get(key) as number | undefined,
      remove: (key: string) => store.delete(key),
      clearAll: () => store.clear(),
      contains: (key: string) => store.has(key),
      getAllKeys: () => Array.from(store.keys()),
    }),
  };
});

// expo-router needs a real navigation tree. useRouter() returns one shared router of jest.fn()s,
// so tests assert with: expect(useRouter().replace).toHaveBeenCalledWith('/(tabs)/home').
jest.mock('expo-router', () => {
  const router = {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    navigate: jest.fn(),
    canGoBack: jest.fn(() => true),
    setParams: jest.fn(),
  };
  return {
    router,
    useRouter: () => router,
    useLocalSearchParams: jest.fn(() => ({})),
    useSegments: jest.fn(() => []),
    usePathname: jest.fn(() => '/'),
    Redirect: () => null,
    Link: ({ children }: { children?: unknown }) => children ?? null,
    Stack: Object.assign(() => null, { Screen: () => null }),
    Tabs: Object.assign(() => null, { Screen: () => null }),
  };
});

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

afterEach(() => {
  jest.clearAllMocks();
});
