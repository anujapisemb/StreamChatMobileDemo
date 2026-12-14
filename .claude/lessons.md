# Cross-run lessons

One lesson per entry, dated, with ticket/PR ID. Edit/delete contradicted
entries. Memory is for surprises — don't record what the code already shows.

## This repo (overrides generic Expo advice in skills/agents)

- **Session tokens live in `secureStorage` via `authStore`** — encrypted MMKV, with the key in SecureStore.
  Don't move them into SecureStore directly, and never put them in plain `storage`.
- **Routes are typed string literals** (`experiments.typedRoutes`), e.g. `router.replace('/(tabs)/home')`.
  There is no routes constants file — don't create one or flag literals.
- **`src/utils/storage.ts` uses `localStorage` on purpose** — it's the web shim behind `Platform.OS === 'web'`.
- **HTTP only through `@/services`** (the published client, or `ApiClient` for what it lacks), screens live in `src/features/<domain>/<Feature>/`.

## Starter (delete once you've got real ones)

### Keyboard + SafeArea stack order

`KeyboardAvoidingView` wrapping `SafeAreaView` (or the reverse) double-counts
insets on iOS and leaves the Android keyboard covering the focused input.
Pick one owner for vertical insets: SafeArea for notches, KeyboardAvoidingView
(or `react-native-keyboard-controller`) for the keyboard. Verify on **both**
simulators — `behavior="padding"` is iOS-only in meaning.

### expo-router params are strings

`useLocalSearchParams()` returns strings (or `string[]`). A boolean/number
you stuffed into `router.push({ params: { id } })` comes back as `"true"` /
`"12"`. Parse at the destination; don't `===` against a number.

### `Dimensions.get` at module scope

`const { width } = Dimensions.get('window')` at the top of a file is the
width at **import time**. Rotate, split-view, or a foldable and the value is
stale. `useWindowDimensions()` inside the component, or subscribe.

### Expo Go vs dev client

A library that needs a native module (`mmkv`, `reanimated` extra, camera,
firebase) will "work" in the JS bundle and crash or no-op in Expo Go. If
`app.json` has `"plugins"` or the app uses `expo-dev-client`, verify on a
dev-client build, not Expo Go.
