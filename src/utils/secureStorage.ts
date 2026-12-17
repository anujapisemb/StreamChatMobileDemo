/**
 * src/utils/secureStorage.ts
 *
 * Encrypted MMKV store for auth tokens. Everything else belongs in `storage`.
 *
 * MMKV encrypts the file with AES-256. The key is random, created once per install, and kept in the
 * iOS Keychain / Android Keystore. Reads are synchronous, like `storage`.
 *
 * If the key is missing or unreadable, the old file is deleted and the user signs in again. If a key
 * cannot be saved, values stay in memory until the app closes. They are never written unencrypted.
 *
 * Web has no Keychain, so it uses `storage` (localStorage), which is not encrypted.
 */
import { Platform } from 'react-native';
import { randomUUID } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { createMMKV, deleteMMKV, type MMKV } from 'react-native-mmkv';
import { logger } from './logger';
import { storage } from './storage';

type SecureStorage = Pick<MMKV, 'set' | 'getString' | 'getNumber' | 'remove' | 'clearAll'>;

const STORE_ID = 'secure';
const KEY_NAME = 'secure_storage_key';
// Readable after the first unlock, and never copied to another device through a backup.
const KEY_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

function readKey(): string | null {
  try {
    return SecureStore.getItem(KEY_NAME, KEY_OPTIONS);
  } catch {
    logger.warn('Secure storage key is unreadable, starting with an empty store');
    return null;
  }
}

function createKey(): string {
  const key = randomUUID().replace(/-/g, ''); // 32 characters, the AES-256 key size
  SecureStore.setItem(KEY_NAME, key, KEY_OPTIONS);
  return key;
}

function createMemoryStorage(): SecureStorage {
  const values = new Map<string, Parameters<MMKV['set']>[1]>();
  return {
    set: (key, value) => void values.set(key, value),
    getString: (key) => values.get(key) as string | undefined,
    getNumber: (key) => values.get(key) as number | undefined,
    remove: (key) => values.delete(key),
    clearAll: () => values.clear(),
  };
}

function openSecureStorage(): SecureStorage {
  if (Platform.OS === 'web') return storage;

  try {
    let encryptionKey = readKey();
    if (!encryptionKey) {
      deleteMMKV(STORE_ID); // unreadable without its key
      encryptionKey = createKey();
    }
    return createMMKV({ id: STORE_ID, encryptionKey, encryptionType: 'AES-256' });
  } catch {
    logger.error('Secure storage is unavailable, the session will not survive a restart');
    return createMemoryStorage();
  }
}

export const secureStorage = openSecureStorage();
