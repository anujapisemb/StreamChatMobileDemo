/**
 * Global test setup — runs after the jest-expo preset, before every test file.
 * All package mocks live here (jest.mock calls are hoisted above the imports below).
 */
import 'react-native-gesture-handler/jestSetup';

// Initialise i18next once so `t()` returns real English copy in tests.
import '@/i18n';

// MMKV is a native module — replace it with in-memory Maps exposing the same sync API, one per store id,
// so a test can tell `storage` from `secureStorage`. Clear the one you use in beforeEach.
jest.mock('react-native-mmkv', () => {
  const stores = new Map<string, Map<string, string | number | boolean>>();
  return {
    createMMKV: jest.fn(({ id = 'default' }: { id?: string } = {}) => {
      const store = stores.get(id) ?? new Map<string, string | number | boolean>();
      stores.set(id, store);
      return {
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
        importAllFrom: (other: { getAllKeys: () => string[]; getString: (key: string) => never }) => {
          other.getAllKeys().forEach((key) => store.set(key, other.getString(key)));
          return store.size;
        },
      };
    }),
    deleteMMKV: jest.fn((id: string) => {
      stores.get(id)?.clear();
      return stores.delete(id);
    }),
  };
});

// The Keychain / Keystore, in memory.
jest.mock('expo-secure-store', () => {
  const items = new Map<string, string>();
  return {
    AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 3,
    getItem: jest.fn((key: string) => items.get(key) ?? null),
    setItem: jest.fn((key: string, value: string) => void items.set(key, value)),
  };
});
jest.mock('expo-crypto', () => ({ randomUUID: jest.fn(() => require('node:crypto').randomUUID()) }));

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
// Reanimated 4.7's native initializer calls setCSSEventHandler, which its JS (Jest) module throws on.
// Still true in 4.8.1. Drop this once the official mock loads without it.
jest.mock('react-native-reanimated/src/initializers', () => ({ initializeReanimatedModule: () => {} }));
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

afterEach(() => {
  jest.clearAllMocks();
});
