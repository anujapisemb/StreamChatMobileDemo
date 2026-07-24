jest.mock('react-native-mmkv', () => {
  const store = new Map<string, string | number | boolean>();
  return {
    createMMKV: () => ({
      set: (key: string, value: string | number | boolean) => store.set(key, value),
      getString: (key: string) => store.get(key) as string | undefined,
      getBoolean: (key: string) => store.get(key) as boolean | undefined,
      getNumber: (key: string) => store.get(key) as number | undefined,
      remove: (key: string) => store.delete(key),
      clearAll: () => store.clear(),
      contains: (key: string) => store.has(key),
    }),
  };
});
