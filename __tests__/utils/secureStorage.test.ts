/** Each test loads the module again, because the store opens on import. */
const load = (arrange: (mocks: { keychain: jest.Mocked<typeof import('expo-secure-store')> }) => void = () => {}) => {
  let result!: {
    secureStorage: typeof import('@/utils/secureStorage').secureStorage;
    mmkv: jest.Mocked<typeof import('react-native-mmkv')>;
    keychain: jest.Mocked<typeof import('expo-secure-store')>;
  };
  jest.isolateModules(() => {
    const keychain = require('expo-secure-store');
    arrange({ keychain });
    const { secureStorage } = require('@/utils/secureStorage');
    result = { secureStorage, keychain, mmkv: require('react-native-mmkv') };
  });
  return result;
};

const secureStores = (mmkv: jest.Mocked<typeof import('react-native-mmkv')>) =>
  mmkv.createMMKV.mock.calls.map(([config]) => config).filter((config) => config?.id === 'secure');

describe('secureStorage', () => {
  beforeEach(() => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => jest.restoreAllMocks());

  it('creates a 32-character key on first use and encrypts with it', () => {
    const { mmkv, keychain } = load();
    const key = keychain.setItem.mock.calls[0][1];

    expect(key).toMatch(/^[0-9a-f]{32}$/);
    expect(secureStores(mmkv)).toEqual([{ id: 'secure', encryptionKey: key, encryptionType: 'AES-256' }]);
  });

  it('reuses the saved key and keeps the stored values', () => {
    const { mmkv, keychain } = load(({ keychain: k }) => k.getItem.mockReturnValue('k'.repeat(32)));

    expect(secureStores(mmkv)[0]?.encryptionKey).toBe('k'.repeat(32));
    expect(keychain.setItem).not.toHaveBeenCalled();
    expect(mmkv.deleteMMKV).not.toHaveBeenCalled();
  });

  it('starts empty with a new key when the saved one is unreadable', () => {
    const { mmkv, keychain } = load(({ keychain: k }) =>
      k.getItem.mockImplementation(() => {
        throw new Error('unreadable');
      }),
    );

    expect(mmkv.deleteMMKV).toHaveBeenCalledWith('secure');
    expect(keychain.setItem).toHaveBeenCalledTimes(1);
  });

  it('keeps values in memory, not on disk, when the key cannot be saved', () => {
    const { mmkv, secureStorage } = load(({ keychain: k }) =>
      k.setItem.mockImplementation(() => {
        throw new Error('no keychain');
      }),
    );
    secureStorage.set('a', 'b');

    expect(secureStores(mmkv)).toEqual([]);
    expect(secureStorage.getString('a')).toBe('b');
  });
});
