/**
 * src/utils/storage.ts
 *
 * Global MMKV storage instance.
 * MMKV is extremely fast and fully synchronous, making it ideal for persistent
 * UI states like themes, language preferences, and simple KV caching.
 */
import { Platform } from 'react-native';
import { createMMKV, deleteMMKV, type MMKV } from 'react-native-mmkv';

const isWeb = Platform.OS === 'web';

// Simple mock for Web using localStorage so the app doesn't crash
const webStorage = {
  set: (key: string, value: string | boolean | number) => {
    if (typeof window !== 'undefined') window.localStorage.setItem(key, value.toString());
  },
  getString: (key: string) => {
    if (typeof window !== 'undefined') return window.localStorage.getItem(key) ?? undefined;
    return undefined;
  },
  getBoolean: (key: string) => {
    if (typeof window !== 'undefined') return window.localStorage.getItem(key) === 'true';
    return false;
  },
  getNumber: (key: string) => {
    if (typeof window !== 'undefined') return Number(window.localStorage.getItem(key)) || 0;
    return 0;
  },
  remove: (key: string) => {
    if (typeof window !== 'undefined') window.localStorage.removeItem(key);
  },
  clearAll: () => {
    if (typeof window !== 'undefined') window.localStorage.clear();
  },
  contains: (key: string) => {
    if (typeof window !== 'undefined') return window.localStorage.getItem(key) !== null;
    return false;
  },
} as unknown as MMKV;

export const storage = isWeb ? webStorage : createMMKV();

// MMKV's smallest file is one memory page: 4 KB or 16 KB, depending on the device.
const LARGEST_PAGE = 16 * 1024;

/**
 * Wipes values that were removed or replaced. MMKV only marks them as gone: `remove`, `clearAll` and `trim`
 * all leave the old bytes readable in the file. This shrinks the file to one page, overwrites the page, and
 * puts the current values back. Not needed on web.
 */
export function eraseRemovedValues(): void {
  if (isWeb) return;
  const backup = createMMKV({ id: 'backup' });
  backup.clearAll();
  backup.importAllFrom(storage);

  storage.clearAll();
  storage.set('filler', ' '.repeat(LARGEST_PAGE));
  storage.clearAll();

  storage.importAllFrom(backup);
  deleteMMKV('backup');
}
