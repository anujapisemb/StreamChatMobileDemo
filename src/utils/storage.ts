/**
 * src/utils/storage.ts
 *
 * Global MMKV storage instance.
 * MMKV is extremely fast and fully synchronous, making it ideal for persistent
 * UI states like themes, language preferences, and simple KV caching.
 */
import { createMMKV, type MMKV } from 'react-native-mmkv';
import { Platform } from 'react-native';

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
