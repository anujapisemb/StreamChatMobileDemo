# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**reactnative-expo-boilerplate-ts** — this repo *is* the boilerplate: an Expo-based React Native TypeScript
starter using a clean, scalable MVVM architecture. Its screens (Login, Register, Home, Settings) are
demo/reference content, not a real product surface — it's the base other apps get forked from. See
`docs/PROJECT_ROADMAP.md` for the phased roadmap on where a forked product should take it next.

This repo is also evolving toward a config-driven, **selectable-feature boilerplate generator** — see
`docs/boilerplate-plan.html` for the full module catalog (Foundation/Selectable/Health), branching model, and
delivery phases. See **"Feature Branch Conventions"** below before starting work on any `feature/*` branch —
it's what keeps every selectable-feature combination composable instead of a merge-conflict minefield.

This repo is also the base used to turn design screens/prompts into working code with Claude. See
**"Working agreement"**, **"Component Reuse Policy"** and **"Building a screen from a design or prompt"** below
before implementing any screen.

**Tech Stack:**
- Expo SDK 58 + React Native 0.88.2 + React 19.3 + TypeScript 6.0 (strict)
- `expo-router` for file-based navigation (`src/app/`)
- MVVM per feature: View (`*.tsx`) / ViewModel (`*.viewmodel.ts`) / Styles (`*.styles.ts`)
- MMKV for synchronous local storage (theme, language) via a subscriber-pattern store; auth tokens in an encrypted one
- Redux Toolkit (`src/redux/`) for feature/domain data fetched via the API — see "State Management" below for
  the scope boundary between this and the MMKV stores
- A published, typed API client package plus `ApiClient` (axios) for what it lacks, both from `@/services`
- Poppins (4 weights) via `expo-font`, applied automatically through `ThemedText`
- i18next + react-i18next + expo-localization for internationalization (English, German)
- Jest (`jest-expo` preset) + `@testing-library/react-native` for testing
- ESLint 9 (flat config) + Prettier + Husky + lint-staged + commitlint

**Package manager: `yarn` (classic v1).** The repo commits `yarn.lock`; use `yarn`/`npx`, not `bun`/`bunx`,
so local runs match CI. Every command below assumes yarn.

## Working agreement

1. **Never assume. Ask.** If the request leaves open what a screen shows, where its data comes from, what a button
   does, or how an empty, loading or error state looks, ask before writing code. Put all open questions in one
   message, each with a recommended answer. Don't invent copy, endpoints, fields or colours to fill a gap.
2. **Reuse, then extend, then create — in that order.** Check [`docs/COMPONENTS.md`](docs/COMPONENTS.md) first. Use
   what fits; add a prop or variant to what nearly fits; build something new only when nothing does, and get a yes
   from the user before you do.
3. **Refactor the duplication you touch.** If your change would add a second copy of something, move it to one shared
   place in the same change. Mention duplication elsewhere; don't widen the change to fix it.
4. **Keep the docs true.** A changed component updates its guide entry, and a changed rule updates this file, in the
   same commit.

## Common Commands

### Development
```bash
yarn start                         # Start Expo dev server (Metro)
yarn android                       # Build & run on Android (expo run:android)
yarn ios                           # Build & run on iOS (expo run:ios, macOS only)
yarn web                           # Run in a browser
```

### Environment flavors
Five flavors — `dev`/`qa`/`stage`/`uat`/`prod` — selected by the `APP_ENV` env var that `app.config.ts`
reads (see "Environment & Native Config" below). Each has a matching script; the bare `yarn start` above
resolves to `dev`:
```bash
yarn start:qa                      # APP_ENV=qa expo start
yarn android:uat                   # APP_ENV=uat expo run:android
yarn ios:prod                      # APP_ENV=prod expo run:ios
yarn prebuild:qa                   # APP_ENV=qa expo prebuild --clean
yarn build:prod                    # npx eas-cli build --profile prod --platform all
```

`APP_ENV` is the only flavor switch. Every flavor script is that variable prefixed onto an ordinary Expo command,
and `app.config.ts` reads it at config-evaluation time. Unset ⇒ `dev`. Local-only values that must stay out of git
(such as `STREAM_API_KEY`, see `docs/features/stream-chat.md`) go in a gitignored `.env.local`, which Expo loads into
`process.env` before it evaluates `app.config.ts`; `.env.example` lists them. Anything read into `expo.extra` ships
inside the app, so it is never a real secret.

### Code Quality
```bash
yarn lint                          # Run ESLint
yarn prettier                      # Format with Prettier
```

### Testing
```bash
yarn test                          # Run tests once
yarn test --watch                  # Watch mode
yarn test:coverage                 # Coverage report
yarn test:ci                       # CI mode (coverage + jest-results.json for the PR comment)
```

Tests live in the root `__tests__/` folder, mirroring `src/`. See "Testing" under "Development Workflow"
for the structure and rules.

### Native projects
This project does not check in `android/` or `ios/`. Generate them on demand when you need to run a full
native build (e.g. adding a config plugin that needs a rebuild). **Prebuild is flavor-specific** — the bundle
id and app name are baked into the generated projects, so pass the flavor and re-run when switching:
```bash
yarn prebuild:qa                 # === APP_ENV=qa expo prebuild --clean
cd ios && pod install && cd ..   # iOS only, macOS
```
Single platform: `APP_ENV=uat npx expo prebuild --clean --platform ios`.

Three prebuild rules that have each already cost someone time:
- **Always `--clean` when switching flavors.** Otherwise the previous flavor's native project survives while
  the JS config moves on, and the bundle-id mismatch only surfaces at signing/upload.
- **Non-interactive means `CI=1`, not `--non-interactive`.** `expo prebuild` has no such flag — it prints
  `--non-interactive is not supported, use $CI=1 instead` and keeps prompting. See `run_prebuild` in
  `fastlane/Fastfile`.
- **The Xcode project/scheme name is flavor-dependent.** Expo strips non-alphanumerics from the display name,
  so `APP_ENV=qa` yields `ios/RNBoilerplateQA.xcodeproj`. Never hardcode a scheme — derive it, as `ios_scheme`
  does.

Don't hand-pin exact versions for `react-native`/`react-native-screens`/`react-native-svg`/
`react-native-safe-area-context` etc. — run `npx expo install --fix` after adding or bumping any
native dependency so versions stay aligned with the current Expo SDK.

**Use `~`/exact ranges on SDK-managed deps, never `^`.** A caret lets a native dep float past the version
Expo verified for the SDK, and the failure mode is ugly: `react-native-screens@4.26.2` under SDK 55 floated
past `~4.23.0` and broke `pod install` with an opaque `[Codegen] Error: ... must be of type
React.ElementRef<>` — the library had moved to a codegen API that RN 0.83's parser didn't accept yet.
`expo install --fix` writes the correct ranges; `code-quality.yml` runs `npx expo install --check` on every
PR so this drift fails CI instead of someone's prebuild. Note `--fix` needs a second pass to pick up
`devDependencies` (`babel-preset-expo`, `jest-expo`, `eslint-config-expo`, `typescript`) — run it until
`--check` reports clean.

Packages Expo does **not** manage — `react-native-nitro-modules`, `react-native-mmkv`,
`@gorhom/bottom-sheet`, `@react-native/jest-preset`, `test-renderer` — are invisible to both commands and
must be bumped by hand on an SDK upgrade. All declare wildcard peer ranges, so nothing warns when they
mismatch; the resolver will not catch it, only a build or test run will.

## Architecture & Directory Structure

```
src/
├── app/                     # expo-router file-based routes (routing ONLY, no business logic)
│   ├── _layout.tsx          # Root layout: i18n bootstrap, font loading, Redux/Toast/SafeArea providers
│   ├── index.tsx            # Entry redirect
│   ├── (auth)/               # Auth group: login, register, forgot-password
│   └── (tabs)/                # Tab group: home, orders, settings
├── features/                # MVVM feature domains (business logic lives here)
│   ├── auth/                # Login, Register, ForgotPassword
│   ├── home/                 # Home
│   ├── orders/                # MyOrders
│   └── settings/              # Settings
│       └── <Feature>/
│           ├── <Feature>.tsx            # View — UI only, reads from the ViewModel hook
│           ├── <Feature>.viewmodel.ts   # ViewModel — state, business logic, side effects
│           ├── <Feature>.styles.ts      # StyleSheet, kept out of the view file
│           └── index.ts                 # Re-export
├── components/               # Reusable global UI components (ThemedText, Button, Card, ...)
├── constants/                 # Colors, Spacing, Typography, Radius design tokens
├── hooks/                     # Shared hooks (useThemeColors, useAppTranslation, useAuthStore, useToast, useIsTablet)
├── i18n/                      # i18next config + translation JSON (en, de)
├── mocks/                     # ALL mock data, one file per resource (see "Mock data")
├── models/                    # Shared TypeScript types/interfaces
├── providers/                  # App-wide React providers (ToastProvider)
├── redux/                      # Redux Toolkit: app/store.ts, hooks.ts, reducer/<Slice>/ (feature/domain API data)
├── services/                   # client.ts (published package), configureApi.ts, ApiClient.ts (axios), Endpoints.ts
├── store/                      # Cross-cutting MMKV state (authStore — subscriber pattern)
└── utils/                      # Helpers (storage.ts, secureStorage.ts — encrypted, logger.ts, scaling.ts)
```

Routes under `src/app/` should stay thin: import a screen from `src/features/**` and render it. Business
logic, state, and API calls belong in the feature's `*.viewmodel.ts`, never in the route file itself.

### Naming Conventions

Verified against the real `Login`/`Home`/`Settings` features — every feature folder follows this exactly:

| Artifact | File | Export convention |
|---|---|---|
| View | `<Feature>.tsx` | `export function <Feature>(): React.ReactElement` |
| ViewModel | `<Feature>.viewmodel.ts` | exports `use<Feature>ViewModel()`; return type is a local `<Feature>ViewModel` interface |
| Styles | `<Feature>.styles.ts` | exports `create<Feature>Styles(colors: ReturnType<typeof useThemeColors>['colors'])` returning `StyleSheet.create({...})` |
| Barrel | `index.ts` | `export { <Feature> } from './<Feature>'` (re-exports the View only) |

The feature folder itself is `PascalCase`, matching the exported component name
(`src/features/<domain>/<Feature>/`). See `src/features/auth/Login/` as the canonical example of all four
files together — it's the richest existing example (form state, validation, navigation, theming, i18n all in
one) and is kept up to date, so prefer pointing at it over embedding example code here that would drift from
the real source.

## Key Architecture Patterns

### Navigation (expo-router)
- File-based routing rooted at `src/app/`. Route groups use parentheses — `(auth)` and `(tabs)` — so the
  segment doesn't appear in the URL/path.
- `src/app/_layout.tsx` is the root layout: initializes i18n as a side-effect import, loads Poppins fonts
  behind an `expo-splash-screen` gate, wraps the tree in `GestureHandlerRootView` → Redux `Provider` →
  `SafeAreaProvider` → `ToastProvider`, and renders the root `Stack`.
- `experiments.typedRoutes` is enabled in `app.config.ts`, so route names are typed — prefer `router.push('/...')`
  with the generated route types over hardcoded strings where possible.

### State Management

Two deliberately separate systems — **don't mix them or duplicate state between them**:

**MMKV subscriber-pattern stores** — for cross-cutting, non-API-derived UI state: auth session, theme,
language. See `src/store/authStore.ts` and `src/hooks/useThemeColors.ts` as the reference implementations:
- A module-level `Set` of listeners.
- Public getters read MMKV synchronously (safe at render time — no `Promise`/async bridge).
- Setters write to MMKV then notify listeners so subscribed hooks re-render.
- Follow this same pattern for new state of this *kind* — don't route it through Redux instead.

**Redux Toolkit (`src/redux/`)** — for feature/domain data fetched via the API (lists, records, paginated
resources — state naturally shaped as `{ data, loading, error }`):
- `src/redux/app/store.ts` — `configureStore`; exports `ReduxStateType`/`AppDispatch`.
- `src/redux/hooks.ts` — `useTypedSelector` and `useAppDispatch` (typed wrappers — always use these, never
  raw `useSelector`/`useDispatch`).
- `src/redux/reducer/ExampleSlice/` — **the template to copy** for a new slice (there is no codegen script —
  this repo intentionally has none; copy the folder, rename it, swap in your resource's generated function and
  type, and register the new reducer in `store.ts`, the same way new screens are built by copying `Login`).
  Copy `src/hooks/useExampleData.ts` with it: it returns `{ data, loading, error, refetch }` to ViewModels.
- ViewModels (through such a hook) are the only place that dispatch thunks and handle their results (loading/error/toast) — Views
  never call `useTypedSelector`/`useAppDispatch` directly, consistent with Views never managing state.
- Do **not** create a Redux slice for auth/theme/language — that duplicates `authStore`/`useThemeColors` and
  creates two competing sources of truth for the same state.

### Storage
- `src/utils/storage.ts` exports a single MMKV instance (`storage`). On web it falls back to a
  `localStorage`-backed shim with the same API so the app doesn't crash in a browser.
- `src/utils/secureStorage.ts` is a second, AES-256-encrypted MMKV store for **auth tokens only**. Its random key
  lives in the Keychain/Keystore (`expo-secure-store`), so reads stay synchronous. A missing key means an empty
  store and a new sign-in. **Never write a token to `storage`**: MMKV leaves removed values readable in its file. Web has no Keychain and uses `localStorage`.
- Don't hardcode storage keys inline in components — keep the key constant next to the module that owns it
  (see `AUTH_KEY` in `authStore.ts`, `THEME_STORAGE_KEY` in `useThemeColors.ts`).

### Mock data
Designers build screens before the API exists, so mock data is fine. It must be easy to find and delete.

- **All mock data lives in `src/mocks/`**, one `<resource>.mock.ts` per resource. No made-up records, fake tokens or fake
  delays anywhere else in `src/`. Copy `src/mocks/auth.mock.ts`.
- **It looks like the real API:** export an async function named `mock<ApiFunction>` (`mockListNotifications`) that returns
  the data the API will return. Replacing it later changes one call, not the screen.
- **Only ViewModels, data hooks and Redux slices import it**, by file path (there is no barrel). Views, routes and
  components never do; ESLint rejects it in `.tsx` files.
- **Types live outside the folder:** from `@/services` if the package has them, otherwise in `src/models/`.
- **Synthetic data only:** no real names, customers or patients, even from a design file.
- **UI copy is not mock data.** Titles, labels and messages go in `en.json`/`de.json`; only records go in `src/mocks/`.
  Mock images go in `assets/mocks/`.
- **To remove a mock:** swap the call for the real one and delete the file. `tsc` lists any caller you missed.

Test data is separate: it stays in `__tests__/`.

**Login, Register, ForgotPassword, Home and Settings are demo screens.** A project rebuilds them to its own requirements,
**in the same folder and route**; never add a second login screen beside the first. Keep signing in through `authStore`,
because the auth gate depends on it.

### Internationalization
- `src/i18n/index.ts` bootstraps i18next once, imported as a side effect from `src/app/_layout.tsx`.
- Language priority: persisted MMKV preference → device locale (`expo-localization`) → `DEFAULT_LANGUAGE`.
- **`src/i18n/config.ts` is the single source of truth** — `SUPPORTED_LANGUAGES`, the `SupportedLanguage`
  type derived from it, `DEFAULT_LANGUAGE`, and `LANGUAGE_LABELS` all live there, and its header comment has
  the step-by-step for adding a locale. Don't reintroduce a parallel union in `src/models/index.ts`; a
  duplicate lived there unused for a while and is exactly the kind of second source of truth that drifts.

### Theming
- `useThemeColors` (`src/hooks/useThemeColors.ts`) resolves colors from system `useColorScheme()`, overridden
  by a manually-persisted MMKV preference. There is no `ThemeContext`/`ThemeProvider` — call the hook
  directly wherever colors are needed.

### Services / API layer
- **Endpoints in the API spec: call the published client's function**, e.g. `listExamples({ throwOnError: true })`,
  imported from `@/services`. Don't hand-write a type or a path the package already has.
- **Anything the package lacks: `ApiClient.get/post/put/delete`**, with its path in `src/services/Endpoints.ts`. No
  `fetch` or raw `axios` in ViewModels, thunks or components.
- `src/services/client.ts` is the only file that names the package, and `configureApi.ts` the only one that configures
  it. What a package must contain: `docs/API_CLIENT_CONTRACT.md`. Installing and upgrading: `docs/BOILERPLATE.md`.
- The default package is a sample, built from `packages/sample-api-client` and installed from `vendor/`. **Never repack
  it under the same version**: Yarn caches local files by path, so others would keep the old copy.
- **Base URL**: read from `app.config.ts`'s per-flavor `expo.extra.apiBaseUrl` via `expo-constants`. There is
  no `.env.*`/`react-native-config` system — per-environment URLs are selected by the `APP_ENV` env var that
  `app.config.ts` reads (see "Environment & Native Config" below). Today's URLs are `example.com`
  placeholders; a fork replaces them with its real endpoints.
- **Auth tokens** live only in `authStore` (`src/store/authStore.ts`), and both clients attach them. On a 401 both call
  the package's `AuthenticationManager.refresh()`, so there is one refresh request however many calls fail. If the
  server rejects the refresh token, or there is none, the session is cleared; a refresh that fails for another reason
  (timeout, 5xx) keeps it. `ApiClient` also clears it on a 403. Nothing navigates from here: the
  `authStore.subscribe`-driven auth gate redirects. Login is still a mock (`src/mocks/auth.mock.ts`) and has no refresh token.
- **Responses must not be cached on disk.** Both clients send `API_HEADERS` (`configureApi.ts`), because iOS otherwise
  saves responses, tokens included, to an unencrypted file. Any new HTTP client needs them too.
- **Log through `logger`** (`src/utils/logger.ts`), never `console`. It redacts tokens, passwords, emails and phone
  numbers, and is silent in release builds.
- **Errors are normalized, not toasted.** `ApiClient` throws, and `toApiError(error)` gives for the published client, a typed `ApiError { message, status }`
  (`src/models/index.ts`) with an i18n-translated message (`network.*` keys in `src/i18n/en.json`/`de.json`).
  `useToast()` is context-based and can't be called from module-level interceptor code — catch the error in
  the calling ViewModel/thunk and show the toast there, the same way `Login.viewmodel.ts` owns its own error
  handling.

## Component Reuse Policy — read before building any screen

**This repo is used to turn design prompts into screens. The #1 rule: reuse an existing component before
building a new one.** Before writing any new UI element, check the inventory below and `src/components/index.ts`.
Only create a new component when nothing in the inventory covers the need — and when you do, follow the
conventions in "Adding a new component" below so it becomes reusable too.

### Component inventory

All exported from `src/components/index.ts`. **Props, defaults, examples and "don't use it for" notes live in
[`docs/COMPONENTS.md`](docs/COMPONENTS.md)** — read the entry before using a component, and don't copy props here.

| Component | Purpose |
|---|---|
| `AppPageTemplate` | Wrapper for every screen: safe area, scroll, keyboard, padding, tablet width |
| `Card` | Grouped content, or a container for rows |
| `ThemedView` | Container that needs a theme background |
| `ThemedText` | All text |
| `AppIcon` | All icons |
| `CustomImage` | Images from a URL, a file or an SVG component |
| `Button` | Filled actions, text links and back links |
| `ThemedTextInput` | Text and password fields |
| `ThemedToggle` | Labelled switch row |
| `SegmentedControl` | One choice from a few visible options |
| `Dialog` | Centred modal: confirmations, short forms |
| `BottomSheet` | Bottom panel: pickers, filters, action menus |
| `PaginatedList` | API list with loading, empty and error states built in |
| `EmptyState` / `ErrorState` | "No data" / "request failed" placeholders |
| `Loader` | Inline or full-screen spinner |

**Design tokens** (`Spacing`, `Radius`, `Typography`, `MAX_FONT_SIZE_MULTIPLIER`) come from `@/constants`; colours
come from `useThemeColors().colors`, never from `Colors` directly, so light and dark both work. One exception: a
perfect-circle radius (`width / 2` on a square element) is computed from that element's own size — leave it inline.

**Shared hooks** (`src/hooks/`): `useThemeColors`, `useAppTranslation`, `useAuthStore`, `useToast`, `useIsTablet`.
Token values and hook return values are listed in the guide.

### Responsive Scaling & Tablet Support

`Spacing`/`Radius` stay **fixed, unscaled** — uniformly inflating them on larger screens doesn't produce a
good tablet layout (it just renders an oversized phone layout).

**Font sizes are the exception — they scale twice:**
- **Device size:** `Typography.fontSize.*` is built from `normalize()` at module load (dampened 0.3, based on
  the screen's *short* side so landscape launch doesn't inflate fonts). Same idea as the old RN-CLI
  boilerplate's `M_*` constants, gentler on tablets.
- **User's device text size** (iOS Dynamic Type / Android font size): always followed, up to 1.25x.

  | Device setting | Text renders at |
  |---|---|
  | Smaller than default (e.g. 0.85x) | The device size, as-is. There is no lower limit |
  | Default to 1.25x | The device size, as-is |
  | Above 1.25x (e.g. 2x, 3x) | 1.25x |

  `maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}` (exported from `@/constants`) does this; it only limits the upper
  end. `ThemedText` and `ThemedTextInput` pass it, and everything else composes them. **Any new raw
  `<Text>`/`<TextInput>` must pass it too.** Leave `allowFontScaling` out: its default, `true`, is what makes text
  follow the device. **Never set it to `false`** — that ignores the device setting completely, smaller sizes included.
  Text drawn by the OS itself, such as `Alert.alert`, can't be limited; use `Dialog` where the limit matters.
  **Enforced by ESLint**: importing `Text`/`TextInput` from `react-native` or rendering `Animated.Text` under
  `src/` fails `yarn lint`, except in `ThemedText.tsx` and `ThemedTextInput.tsx`. To animate text, put `ThemedText`
  inside an `Animated.View`, as `ToastProvider` does.
- **Never truncate to make big text fit** (`numberOfLines`/ellipsis). Text wraps; containers holding text use
  `minHeight`/padding, never a fixed `height`. Text in a row needs `flexShrink: 1`/`flex: 1`, or the row needs
  `flexWrap: 'wrap'`; otherwise it pushes its neighbours off screen. Check at the smallest and largest device text
  sizes, in German.
- **Known issue:** React Native can clip text when the OS text size changes *while the app is open*. It is correct
  after a relaunch, so relaunch before judging a large-text layout.

Two separate, opt-in layout tools besides that:

- **`src/utils/scaling.ts`** (`scale`, `verticalScale`, `moderateScale`, `moderateVerticalScale`, `normalize`)
  — device-relative sizing for *specific elements* that need it (a hero image, a logo circle), computed from
  a 375×812 baseline. Not reactive to rotation (called once at style-definition time) — reach for these only
  where a screen has a specific reason to, never as a blanket replacement for the design tokens.
- **`useIsTablet()`** (`src/hooks/useIsTablet.ts`) — the real tablet-compatibility lever, for **layout
  branching** (column counts, side-by-side vs. stacked, navigation shape) rather than number-scaling.
  Reactive via `useWindowDimensions()` (updates live on rotation/iPad Split View), breakpoint is
  `Math.min(width, height) >= 600` (Android's `sw600dp` convention — orientation-independent).
  `app.config.ts`'s `orientation` is `"default"` (not locked to portrait) so rotation can actually happen.

**Already applied, not just available** — two real usages to copy from rather than inventing the pattern:
- `AppPageTemplate` (used by every screen) caps content at a max width and centers it on tablet via
  `constrainWidthOnTablet` (default `true`) — this is why screens don't need to think about "don't stretch
  edge-to-edge on an iPad," it's handled once at the template level. Opt out only for full-bleed screens
  (map/camera).
- `src/features/home/Home/Home.tsx` branches the architecture-overview cards into a 2-column grid on tablet
  (`isTablet ? layoutStyles.archCardGrid : undefined`, `Card style={isTablet ? layoutStyles.archCardTablet : undefined}`)
  vs. stacked single-column on phone — the reference example for "list of cards that should go multi-column
  on tablet."

### Typography & Fonts

- Poppins (Regular/Medium/SemiBold/Bold — the 4 weights `ThemedText`'s variants use) is loaded via
  `useFonts()` in `src/app/_layout.tsx`, gated behind `expo-splash-screen` so there's no flash of
  system-font text before it's ready. Font files live in `assets/fonts/`.
- **`ThemedText` applies the correct Poppins weight automatically per `variant`** — no manual work needed for
  ordinary text. It sets `fontFamily`, not `fontWeight`: Poppins here is 4 separate static font files, not a
  variable font, so `fontFamily` alone determines the rendered weight (setting `fontWeight` alongside a
  specific static `fontFamily` is unreliable across platforms — don't reintroduce it).
- **Any component rendering a raw `<Text>` instead of composing `ThemedText` must set `fontFamily` from
  `Typography.fontFamily.*` explicitly** — it will otherwise silently render in the system font. This is the
  concrete reason behind the existing "compose `ThemedText`, don't hand-roll" rule. `Button` composes
  `ThemedText` for exactly this reason; `ThemedTextInput` wraps a real `TextInput` (a different native
  primitive that can't use `ThemedText`) and sets `fontFamily` directly instead.

### Non-negotiable rules when building a screen
1. **No hardcoded colors, spacing, or font sizes.** Use `useThemeColors()`, `Spacing`, and `Typography`/
   `ThemedText` variants. A hex color or a raw `16`/`24` in a `StyleSheet` is a bug, not a style choice. ESLint rejects
   raw colors and `fontWeight` outside `src/constants/`; raw spacing is on you.
2. **No hardcoded user-facing strings.** Add a key to `src/i18n/en.json` (and `de.json`), then read it via
   `useAppTranslation().t('namespace.key')`.
3. **No direct icon-library imports.** Always render icons through `AppIcon` (enforced by ESLint).
4. **Wrap every screen body in `AppPageTemplate`** unless it's a full-bleed view (map/camera) — don't hand-roll
   `ScrollView`/`KeyboardAvoidingView` per screen.
5. **Compose existing components before writing raw `View`/`Text`/`TextInput`.** If a design shows a labeled
   switch, that's `ThemedToggle`, not a hand-built `Switch` + `Text` row. If it shows a card list, that's
   `Card` (+ `PaginatedList` if paginated/async), not a bespoke `FlatList`.
6. **Every interactive element needs an accessible name.** An icon-only control and a `Pressable` row both
   announce as a bare "button" without one. Beware the inverse too: putting `accessibilityLabel` on a
   container *silences its children*, so a row label must carry everything the row says, not just its title.

### Row-list cards own their padding
A `Card` holding a list of rows takes `padding={false}` and each row supplies its own. A card's inset
stacking on top of a row's is the recurring cause of "too much padding at the top and bottom".

### Adding a new component
Only do this when the inventory above genuinely has no match (or an existing component would need to change
shape, not just add a prop, to fit). The `create-reusable-component` skill walks through this.
1. **Global/reusable across features** → `src/components/<Name>.tsx`, and export it from
   `src/components/index.ts` (with its props type, if consumers will need it — see existing exports as the
   pattern).
2. **One-off, specific to a single feature** → keep it colocated inside that feature's folder
   (`src/features/<domain>/<Feature>/`) instead of polluting the global component library.
3. Every new global component must: accept a `style` prop for overrides, read colors via `useThemeColors()`
   (support both themes), and follow the prop-naming conventions already in use (`onPress`, `onChange`,
   `variant`, `label`, etc. — match the existing components' vocabulary rather than inventing new terms for
   the same concept).
4. Add its entry to `docs/COMPONENTS.md` and a test in `__tests__/components/`. `__tests__/docs/components-guide.test.ts`
   fails while the entry is missing.
5. If an existing component is *close* but missing a variant/prop, extend it (add a prop/variant) rather than
   duplicating it as a new component.

## Feature Branch Conventions

Every module in `docs/boilerplate-plan.html`'s catalog (Foundation/Selectable/Health) is built on its own
`feature/<name>` branch, one owner each, merging into `develop` behind a flag — never directly into `main`.
This is what lets a future generator/portal compose any combination of selected features without an N-way
merge conflict on every combination someone picks. Follow these rules on **every** feature branch, not just
screens:

1. **Register, don't hardwire.** A feature adds itself through the module registry / its own route group — it
   never hand-edits a file another feature also depends on (root `_layout.tsx`, `package.json`, shared
   navigation) to wire itself in. If the registry doesn't exist yet for what you're building, keep the
   integration point as small and additive as possible and flag it clearly in the feature's doc (see below) so
   it's easy to formalize later.
2. **Public API is `index.ts` only.** Other features/routes import a feature's exports from its `index.ts`
   barrel, never a deep path — this is what keeps a feature swappable/removable.
3. **Feature flag, default off.** Every feature merges into `develop` disabled by default so `develop` stays
   green even mid-build. (Existing screens like Login/Home/Settings predate this convention and aren't flagged
   retroactively.)
4. **Document the feature.** Every `feature/<name>` branch must include `docs/features/<name>.md`, based on
   `docs/features/TEMPLATE.md` — this is the spec other owners and the eventual generator read to know what
   the module needs (deps, env keys, native config, flag name). Keep it updated as the feature evolves, not
   just written once at branch creation.
5. **No secrets/PII in logs**, consistent with the `ApiClient` error-handling rules above.
6. **Degrade gracefully if excluded.** A feature that depends on another (see the catalog's `needs F#` chips)
   must not crash when generated without it — check availability, don't assume presence.
7. Before opening a PR into `develop`, confirm the checklist in `docs/boilerplate-plan.html` §05 (flag added,
   registers via registry, exports via `index.ts`, tests added, no secrets/PII, degrades gracefully, doc file
   present/updated).

## Configuration Files

### TypeScript (`tsconfig.json`)
- Extends `expo/tsconfig.base`, strict mode on.
- `@/*` path alias maps to `src/*` (mirrored in `babel.config.js` via `babel-plugin-module-resolver`).
- `types` is `["jest", "node"]` — `node` is what lets `app.config.ts` read `process.env.APP_ENV`.

### ESLint (`eslint.config.cjs`)
- Flat config (ESLint v9), TypeScript-aware via `parserOptions.project`.
- Root-level plain JS/CJS config files (`babel.config.js`, `commitlint.config.js`, `jest.config.js`,
  `eslint.config.cjs`) are excluded from typed linting since they aren't included in `tsconfig.json`.
- Enforces import ordering (external → internal `@/**` → sibling/parent → index) and alphabetized imports.
- Unused vars are flagged unless prefixed with `_`.
- **Accessibility**: every rule of `eslint-plugin-react-native-a11y` is on, except `has-accessibility-hint` (a hint is
  optional). It requires a role or name on touchables and `accessibilityIgnoresInvertColors` on images. The plugin
  declares ESLint ≤8 as its peer, so Yarn warns on install; it runs correctly on ESLint 9.
- **Design-system guards under `src/`**: no `Text`/`TextInput` from `react-native`, no `@expo/vector-icons`
  (deep paths included), no `@/mocks` in `.tsx` files, no `Animated.Text`, no `allowFontScaling={false}`, no raw colours (hex, `rgb()`, `hsl()`, or
  a named colour on a colour key or prop), no `fontWeight`. Each has an exemption only for the file that owns it
  (`ThemedText`, `ThemedTextInput`, `AppIcon`, `src/constants/`). Flat config *replaces* a rule's options when a later
  block sets the same rule, so add a new ban to the existing `no-restricted-*` blocks, never in a new one.

### Prettier (`.prettierrc.json`)
- Tab width 2, print width 120, single quotes, trailing commas, arrow parens always.

### Jest (`jest.config.js`)
- `jest-expo` preset on Jest 30 since SDK 58 (`jest-expo@58` depends on `@jest/globals`/`jest-snapshot` at
  `^30`). Keep the root `jest` and `babel-jest` devDependencies on the same major as `jest-expo`'s — `expo
  install --fix` moves `jest` but not `babel-jest`.
- `jest.setup.ts` stubs `react-native-reanimated/src/initializers`. Reanimated 4.7+'s native initializer calls
  `setCSSEventHandler`, which its JS (Jest) module throws on, so every suite that imports it (e.g. through
  `@gorhom/bottom-sheet`) fails to load. Still unfixed in 4.8.1; drop the stub once the official mock loads.
- Two peer packages must stay installed or the suite won't even start: **`@react-native/jest-preset`**
  (pinned to the RN version — `jest-expo` moved the RN preset out into it and now peer-depends on it) and
  **`test-renderer`** (`@testing-library/react-native` v13+ replaced `react-test-renderer` with it). Neither
  is auto-installed, and neither is covered by `expo install --check`.
- `@testing-library/react-native`'s `render()` is **async** since v14 — `await render(...)` in every test,
  or queries land on a `Promise` instead of the result.
- `jest.setup.ts` mocks `react-native-mmkv` with an in-memory `Map` so storage-backed hooks/stores are
  testable without a native MMKV binding.
- `@/*` alias mapped via `moduleNameMapper`.
- Coverage collected from `src/**`, excluding test files and `src/app/**` (routing glue, not logic).

### Git hooks (`.husky/`) & commitlint
- `pre-commit` runs `npx lint-staged` → ESLint `--fix` + Prettier on staged `.{js,jsx,ts,tsx}`.
- `commit-msg` runs commitlint with `@commitlint/config-conventional`, so commit subjects must be
  conventional (`feat:`, `fix:`, `chore:` …). Config lives in `commitlint.config.js`.

### Babel (`babel.config.js`)
- `babel-preset-expo` + `babel-plugin-module-resolver` (`@` → `./src`) + `react-native-reanimated/plugin`
  (must stay last in the plugin list).

## Development Workflow

### Building a screen from a design or prompt
Use the `create-screen` skill; it runs these steps and asks about whatever the prompt leaves open.

1. **Inventory first.** Read `docs/COMPONENTS.md`. List which existing components cover the design, and which (if any)
   genuinely have no match.
2. Create the feature folder under `src/features/<domain>/<Feature>/` with `.tsx`, `.viewmodel.ts`,
   `.styles.ts`, and `index.ts`, following the existing `Login`/`Home`/`Settings` features as a template.
   - `<Feature>.tsx` (View): layout only, composed from `AppPageTemplate` + existing components. No inline
     business logic, no direct API calls, no raw color/spacing values.
   - `<Feature>.viewmodel.ts`: all state, side effects, and derived values, returned as a single hook the
     view calls.
   - `<Feature>.styles.ts`: `StyleSheet.create` for layout only — colors/spacing still come from
     `useThemeColors()`/`Spacing` inside the component, not hardcoded in the stylesheet.
   - No API yet? Put the data in `src/mocks/` and call it from the ViewModel or slice, per "Mock data" above.
3. Add any new copy to `src/i18n/en.json` and `src/i18n/de.json` under a namespace matching the feature.
4. Only build a new component per the "Adding a new component" rules above — and prefer extending an
   existing one over creating a near-duplicate.
5. Add a thin route file under `src/app/` (inside `(auth)` or `(tabs)` as appropriate, or a new route group
   if the design introduces a new top-level flow) that imports and renders the feature component. Routes
   contain no UI or logic of their own.
6. Add a ViewModel test at `__tests__/features/<domain>/<Feature>.viewmodel.test.ts` (see "Testing" below)
   covering validation, the happy path, and navigation.
7. Run `yarn lint`, `npx tsc --noEmit`, and `yarn test` before considering the screen done.

### Testing

**Where tests go.** All tests live in the root `__tests__/` folder, mirroring `src/` — never next to the source
file. Only files named `*.test.ts(x)` run.

```
__tests__/
├── components/<Component>.test.tsx               # src/components/<Component>.tsx
├── hooks/<hook>.test.ts                          # src/hooks/<hook>.ts
├── store/<store>.test.ts                         # src/store/<store>.ts
├── services/<Service>.test.ts                    # src/services/<Service>.ts
├── redux/<Slice>.test.ts                         # src/redux/reducer/<Slice>/index.ts
├── docs/components-guide.test.ts                 # docs/COMPONENTS.md covers every component
├── i18n/<file>.test.ts                           # src/i18n/<file>.ts
├── features/<domain>/<Feature>.viewmodel.test.ts # src/features/<domain>/<Feature>/<Feature>.viewmodel.ts
└── utils/
    ├── test-utils.tsx                            # helper, not a suite: renderWithProviders, createTestStore
    └── <util>.test.ts                            # src/utils/<util>.ts
```

**What to test for each kind of file** — copy the existing test of the same kind as the template:

| Source | What to cover | Template |
|---|---|---|
| ViewModel | Validation errors, happy path (state + side effect), navigation calls | `features/auth/Login.viewmodel.test.ts` |
| Component | Renders content; props change behaviour (disabled, loading, variant) | `components/Button.test.tsx` |
| Hook | Returned values, updates after `act()` | `hooks/useThemeColors.test.ts` |
| MMKV store | Getters/setters, subscribers notified, unsubscribe | `store/authStore.test.ts` |
| Redux slice | Thunk fulfilled + rejected (mock the API function), each reducer | `redux/ExampleSlice.test.ts` |
| ApiClient | Through the real interceptors, faking only axios' adapter | `services/ApiClient.test.ts` |

**Rules**
- Import source via the `@/` alias, through the module's `index.ts` barrel where one exists (`@/components`,
  `@/services`) — the same public API the app uses.
- Test ViewModels with `renderHook` rather than rendering the whole screen — that's where the logic lives.
  Views only need a test when they have conditional rendering worth checking.
- Use `@testing-library/react-native` queries (`screen.getByRole`/`getByText`); prefer role + accessible
  name. No snapshot-only tests.
- RNTL v14 is async: `await render(...)`, `await renderHook(...)`, `await fireEvent.press(...)`,
  `await act(async () => ...)`.
- Components that call `useToast()` or Redux hooks: render with `renderWithProviders` from
  `__tests__/utils/test-utils.tsx`. When you register a new reducer in `src/redux/app/store.ts`, add it to
  `createTestStore` there too.
- Never call the network. In slice/ViewModel tests, mock the package function as `ExampleSlice.test.ts` does, or spy
  on `ApiClient` (`jest.spyOn(ApiClient, 'get').mockResolvedValue(...)`); only `ApiClient.test.ts` goes one level lower, to axios.
- In `beforeEach`, call `storage.clearAll()` in tests that touch theme or language, and `secureStorage.clearAll()` for
  auth. Restore
  spies with `jest.restoreAllMocks()` in `afterEach`. `jest.clearAllMocks()` already runs after every test.
- Use fake timers (`jest.useFakeTimers()` + `advanceTimersByTime`) for code with `setTimeout`, never real
  waits.
- Assert on visible text with `t('key')`, not hardcoded English — the real i18n runs in tests.

**Mocks.** Every package mock lives in `jest.setup.ts` — never `jest.mock()` a package inside a test file,
and no `__mocks__/` folder. Already mocked: `react-native-mmkv` (one in-memory store per id), `expo-secure-store`, `expo-crypto`, `expo-router` (get the
shared `jest.fn()` router via the mocked `useRouter()`), reanimated, worklets, gesture-handler,
safe-area-context. `jest-expo` already mocks `expo-*` modules and asset imports. When a new native
dependency breaks tests, add its `jest.mock()` to `jest.setup.ts` — use the package's official jest mock if
it ships one.

## Environment & Native Config

- No `react-native-config`/`.env.*` per-flavor setup and no checked-in native projects — intentionally so,
  since this stays a managed Expo project. All config (bundle identifier, display name, icons, splash screen,
  plugins) lives in **`app.config.ts`**, which replaced `app.json` so the config can be computed per flavor.
- **Flavors**: `app.config.ts` reads `process.env.APP_ENV` (`dev`/`qa`/`stage`/`uat`/`prod`, defaulting to
  `dev`) and resolves `name`, `ios.bundleIdentifier`/`android.package`, and `extra.apiBaseUrl` from a single
  `FLAVORS` map. Non-prod flavors get a suffixed bundle id (`…​.qa`, `…​.uat`) so all five can be installed
  side by side; `prod` keeps the unsuffixed, store-registered id. A fork changes `BASE_BUNDLE_ID`, the display
  names and the placeholder `example.com` API URLs — nothing else.
- `expo-router`, `expo-localization`, `expo-secure-store`, `expo-splash-screen`, `expo-font` and
  `expo-status-bar` are registered as Expo config plugins in `app.config.ts`. `expo install --fix` can't edit a
  `.ts` config, so when it prints "Add the following to your Expo config", add those plugins by hand.
- **iOS 27 / Xcode 27 — scene lifecycle.** Apps built with the iOS 27 SDK are terminated at launch unless
  they adopt the UIKit scene lifecycle. SDK 58's template includes it, so no config is needed. (SDK 57 needed
  `expo-build-properties` → `ios.enableSceneSupport: true`; that option and the dependency were removed in the
  SDK 58 upgrade.) Never hand-edit `ios/` to fix this — `prebuild --clean` wipes it.
- **Builds**: `eas.json` carries a matching profile per flavor. `dev`/`qa`/`stage`/`uat` are
  `distribution: internal` (Android APK + ad-hoc iOS device builds); `prod` is `distribution: store` (Android
  app-bundle, `autoIncrement: true`). Run them via `yarn build:<flavor>`.
- Running an actual EAS build requires a one-time `eas init` — it links the Expo project and prints a
  `projectId` you must paste into `extra.eas.projectId` by hand, since EAS CLI can only auto-patch `app.json`,
  not a `.ts` config — plus an `EXPO_TOKEN` secret in CI. Neither is set up in the boilerplate.
- Sentry/biometrics integrations remain out of scope; add them as Expo config plugins if needed. Firebase
  appears only as an App Distribution *target* for the Android release lane — there is no Firebase SDK in the app.

### Release pipelines

Two independent paths ship a build. Both read the same `app.config.ts` flavor config, so a build produced by
either carries identical bundle ids and API URLs.

| | EAS (cloud) | Self-hosted (fastlane) |
|---|---|---|
| Runs on | `ubuntu-latest`, builds in Expo's cloud | `[self-hosted, macmini]` |
| Workflows | `<flavor>-build.yml` | `<flavor>-selfhosted.yml` |
| iOS target | store/internal via `eas submit` (opt-in `submit` input) | TestFlight via `upload_to_testflight` |
| Android target | Play Console via `eas submit` | Firebase App Distribution |
| Needs | `EXPO_TOKEN`, `eas init` | Apple API key, Android keystore, Firebase token |

**`fastlane/Fastfile` conventions** — two lanes, `ios beta` and `android beta`, both taking `env:<flavor>`:

- **It reads `app.config.ts`, it does not restate it.** `expo_config(env)` shells out to
  `APP_ENV=<env> npx expo config --type public --json` and parses the result, so the bundle identifier used
  for signing/upload always matches what the app was actually built with. Don't reintroduce a hardcoded
  per-flavor map of bundle ids — that's a second source of truth that silently drifts.
- **The iOS scheme is derived, never hardcoded.** Expo names the Xcode project from `name` with
  non-alphanumerics stripped, so "RN Boilerplate QA" becomes `RNBoilerplateQA.xcodeproj`. `ios_scheme` reads
  that name off the generated project. A hardcoded scheme string breaks the moment a display name changes,
  and is wrong for every flavor whose name contains a space.
- **Prebuild is non-interactive via `CI=1`**, not `--non-interactive` — `expo prebuild` has no such flag and
  warns as much.
- `firebase_app_distribution` comes from a fastlane **plugin**; it's declared in `fastlane/Pluginfile` and
  pulled in by the root `Gemfile`'s `eval_gemfile`. Without that the Android lane fails with "Could not find
  action".
- `Gemfile.lock` is intentionally not committed — the runner and local machines differ in Ruby version.

## Continuous Integration (`.github/workflows/`)

- `code-quality.yml` — `expo install --check` + lint + `tsc --noEmit` on push/PR to `main`/`develop`. It
  deliberately does **not** run tests; `pr-coverage.yml` owns that. The dependency check runs first because
  it's the cheapest step and a drifted native dep invalidates the other two signals anyway — see
  "Native projects" above for what it's guarding against.
- `pr-coverage.yml` — runs `yarn test:ci` on PRs and posts a test/coverage summary comment, then fails the
  job only if tests failed. It consumes `jest-results.json` and `coverage/coverage-summary.json`, both
  produced by the `test:ci` script and `jest.config.js`'s `json-summary` reporter.
- `gitleaks.yml` (+ `.gitleaks.toml`) — secret scanning on push/PR.
- `{dev,qa,stage,uat,prod}-build.yml` — `workflow_dispatch`-only EAS builds per flavor (no auto-build on
  push, by design). Two inputs: `platform` (`all`/`ios`/`android`) and `submit` (boolean, default `false`)
  which appends `--auto-submit`. Blocked on the `eas init` / `EXPO_TOKEN` setup noted above.
- `{dev,qa,stage,uat,prod}-selfhosted.yml` — `workflow_dispatch`-only fastlane builds on the mac mini runner.
  Two jobs (`ios`, `android`) gated on the `platform` input; the Android job decodes
  `ANDROID_KEYSTORE_BASE64` into `android-signing/upload-keystore.jks` before the lane and removes it after
  (`if: always()`). Required secrets are tabulated in `docs/BOILERPLATE.md`.

- `publish-api-client.yml` — publishes the sample client to GitHub Packages on an `api-client-v*` tag, and is the
  template for backend repos.

Workflows that need dependencies use `.github/actions/install` (Node 22, yarn cache, `yarn install --frozen-lockfile
--ignore-engines`). It signs in to GitHub Packages only when the optional `GH_PACKAGES_TOKEN` secret exists. Never
reference that token in the committed `.npmrc`: Yarn 1 fails every command when the variable is unset.

**A `boolean` `workflow_dispatch` input is not a shell boolean.** In an `if:`/`${{ }}` expression compare it
explicitly (`inputs.submit == true`); interpolated into a `run:` step it renders as the string
`true`/`false`, which is truthy either way in shell.

## Important Notes

### Import Aliases
Use the `@/*` alias for anything under `src/`:
```typescript
import { Button } from '@/components';   // ✅ Use
import { Button } from '../../components'; // ❌ Avoid
```

### Storage Keys
Keep storage key constants colocated with the module that owns them (see `authStore.ts`,
`useThemeColors.ts`) rather than centralizing them in a shared enum — this keeps ownership of each key clear.

## Claude workflow pack (`.claude/`)

Project skills/agents for Expo work — this `CLAUDE.md` wins wherever they disagree. Repo-specific overrides
of their generic advice (MMKV session token, typed route literals, web `localStorage` shim) live at the top
of `.claude/lessons.md`.

| Skill | Use when |
|---|---|
| `expo-planning` | "add X", a ticket, anything >2 files that isn't just one new screen |
| `create-screen` | A new screen from a written prompt — asks about gaps, maps it to existing components, builds it |
| `create-reusable-component` | A new shared component, or a new prop/variant on one — decides reuse / extend / create |
| `apply-design-tokens` | Replacing raw colors, spacing, radii or fonts with tokens |
| `ship-feature` | Multiple screens, or 3+ files that aren't just one new screen — runs `standards-auditor` → `implementer`s + `test-writer` → `reviewer` |
| `expo-code-review` | PR number/URL, "is this ok to merge" |
| `root-cause` | "I changed it and nothing happened" |
| `run-expo` | start Metro, simulators, jest |
| `expo-ui-consistency` | responsive / visual QA across screens |

Regenerate `.claude/metrics.md` with `bash .claude/scripts/measure.sh`. Don't commit `.claude/settings.local.json`.
