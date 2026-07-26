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
**"Component Reuse Policy"** and **"Building a screen from a design or prompt"** below before implementing
any screen — the short version: check `src/components/` first, reuse what exists, and only build new
components when nothing already covers the need.

**Tech Stack:**
- Expo SDK 55 + React Native 0.83.2 + React 19.2 + TypeScript 5.9 (strict)
- `expo-router` for file-based navigation (`src/app/`)
- MVVM per feature: View (`*.tsx`) / ViewModel (`*.viewmodel.ts`) / Styles (`*.styles.ts`)
- MMKV for synchronous local storage (theme, language, auth token) via a subscriber-pattern store
- Redux Toolkit (`src/redux/`) for feature/domain data fetched via the API — see "State Management" below for
  the scope boundary between this and the MMKV stores
- Axios via `ApiClient` (`src/services/`) for all HTTP calls, with token-refresh interceptors
- Poppins (4 weights) via `expo-font`, applied automatically through `ThemedText`
- i18next + react-i18next + expo-localization for internationalization (English, German)
- ESLint 9 + Prettier

## Common Commands

### Development
```bash
bun run start                      # Start Expo dev server (Metro)
bun run android                    # Build & run on Android (expo run:android)
bun run ios                        # Build & run on iOS (expo run:ios, macOS only)
bun run web                        # Run in a browser
```

There's no CLI-style `android:*`/`ios:*` flavor scripts — environment/build variants should be handled via
EAS Build profiles (`eas.json`) if/when they're introduced, not native build flavors.

### Native projects
This project does not check in `android/` or `ios/`. Generate them on demand when you need to run a full
native build (e.g. adding a config plugin that needs a rebuild):
```bash
npx expo prebuild --clean
cd ios && pod install && cd ..   # iOS only, macOS
```

Don't hand-pin exact versions for `react-native`/`react-native-screens`/`react-native-svg`/
`react-native-safe-area-context` etc. — run `npx expo install --fix` after adding or bumping any
native dependency so versions stay aligned with the current Expo SDK.

## Architecture & Directory Structure

```
src/
├── app/                     # expo-router file-based routes (routing ONLY, no business logic)
│   ├── _layout.tsx          # Root layout: i18n bootstrap, font loading, Redux/Toast/SafeArea providers
│   ├── index.tsx            # Entry redirect
│   ├── (auth)/               # Auth group: login, register, forgot-password
│   └── (tabs)/                # Tab group: home, settings
├── features/                # MVVM feature domains (business logic lives here)
│   ├── auth/                # Login, Register, ForgotPassword
│   ├── home/                 # Home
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
├── models/                    # Shared TypeScript types/interfaces
├── providers/                  # App-wide React providers (ToastProvider)
├── redux/                      # Redux Toolkit: app/store.ts, hooks.ts, reducer/<Slice>/ (feature/domain API data)
├── services/                   # ApiClient.ts (axios + interceptors), Endpoints.ts
├── store/                      # Cross-cutting MMKV state (authStore — subscriber pattern)
└── utils/                      # Helpers (storage.ts — MMKV instance; scaling.ts — opt-in responsive helpers)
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
- `experiments.typedRoutes` is enabled in `app.json`, so route names are typed — prefer `router.push('/...')`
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
  this repo intentionally has none; copy the folder, rename it, adjust the data type/endpoint, and register
  the new reducer in `store.ts`, the same way new screens are built by copying `Login`/`Home`/`Settings`).
- ViewModels are the only place that dispatch thunks and handle their results (loading/error/toast) — Views
  never call `useTypedSelector`/`useAppDispatch` directly, consistent with Views never managing state.
- Do **not** create a Redux slice for auth/theme/language — that duplicates `authStore`/`useThemeColors` and
  creates two competing sources of truth for the same state.

### Storage
- `src/utils/storage.ts` exports a single MMKV instance (`storage`). On web it falls back to a
  `localStorage`-backed shim with the same API so the app doesn't crash in a browser.
- Don't hardcode storage keys inline in components — keep the key constant next to the module that owns it
  (see `AUTH_KEY` in `authStore.ts`, `THEME_STORAGE_KEY` in `useThemeColors.ts`).

### Internationalization
- `src/i18n/index.ts` bootstraps i18next once, imported as a side effect from `src/app/_layout.tsx`.
- Language priority: persisted MMKV preference → device locale (`expo-localization`) → `DEFAULT_LANGUAGE`.
- Add a language by dropping a new JSON file in `src/i18n/`, registering it in the `resources` object in
  `src/i18n/index.ts`, and extending the `SupportedLanguage` union in `src/models/index.ts`.

### Theming
- `useThemeColors` (`src/hooks/useThemeColors.ts`) resolves colors from system `useColorScheme()`, overridden
  by a manually-persisted MMKV preference. There is no `ThemeContext`/`ThemeProvider` — call the hook
  directly wherever colors are needed.

### Services / API layer
- `src/services/ApiClient.ts` is the axios-based HTTP client — **all network calls go through it** (`ApiClient.get/post/put/delete`), no `fetch`/raw `axios` calls from ViewModels, Redux thunks, or components.
- `src/services/Endpoints.ts` holds relative path constants (the axios instance already carries `baseURL`) —
  add new resources there rather than hardcoding path strings at call sites.
- **Base URL**: read from `app.json`'s `expo.extra.apiBaseUrl` via `expo-constants` (no `.env.*`/
  `react-native-config` system exists — real per-environment values are a future EAS-Build-profiles concern).
- **Auth token handling** is fully delegated to `authStore` (`src/store/authStore.ts`) — `ApiClient` never
  touches MMKV directly. Request interceptor attaches `Authorization: Bearer <token>`. On a 401, concurrent
  requests queue behind a single in-flight token refresh and replay once it resolves; on refresh failure or a
  403, `authStore.clearToken()` is called (no direct navigation from the interceptor — the existing
  `authStore.subscribe`-driven auth gate handles the redirect reactively). The refresh call itself
  (`refreshAccessToken()` in `ApiClient.ts`) is a `// TODO` placeholder pending a real backend, matching the
  mock-login convention already in `Login.viewmodel.ts`.
- **Errors are normalized, not toasted, by `ApiClient`.** It throws a typed `ApiError { message, status }`
  (`src/models/index.ts`) with an i18n-translated message (`network.*` keys in `src/i18n/en.json`/`de.json`).
  `useToast()` is context-based and can't be called from module-level interceptor code — catch the error in
  the calling ViewModel/thunk and show the toast there, the same way `Login.viewmodel.ts` owns its own error
  handling.

## Component Reuse Policy — read before building any screen

**This repo is used to turn design prompts into screens. The #1 rule: reuse an existing component before
building a new one.** Before writing any new UI element, check the inventory below and `src/components/index.ts`.
Only create a new component when nothing in the inventory covers the need — and when you do, follow the
conventions in "Adding a new component" below so it becomes reusable too.

### Component inventory (`src/components/`, all exported from `src/components/index.ts`)

| Component | Use it for | Key props |
|---|---|---|
| `ThemedText` | Any text | `variant`: `title`\|`subtitle`\|`body`\|`caption`\|`label`, `muted`, `numberOfLines` |
| `ThemedView` | Any container that needs theme-aware background | `variant`: `background`\|`surface` |
| `Button` | Primary/secondary/destructive actions | `title`, `onPress`, `variant`, `disabled`, `loading` |
| `ThemedTextInput` | Any text field — **`secureTextEntry` fields get a built-in show/hide eye-icon toggle automatically, don't hand-build one** | `label`, `value`, `onChangeText`, `error`, `secureTextEntry`, `keyboardType` |
| `ThemedToggle` | Labeled switch row (settings, preferences) | `label`, `value`, `onValueChange`, `icon`, `description` |
| `Card` | Grouped content block / list row container | `variant`, `padding` (Spacing key or `false`), `onPress` |
| `AppIcon` | **All icons** — never import `Ionicons`/an icon lib directly | `name` (Ionicons glyph) or `customIcon` (SVG element), `size`, `color` |
| `AppPageTemplate` | Screen-level wrapper (scroll, keyboard-avoid, centering, padding, **tablet width constraint**) | `scrollable`, `avoidKeyboard`, `centered`, `padHorizontal`, `constrainWidthOnTablet` |
| `Dialog` | Centered modal (confirmations, forms) | `visible`, `onClose`, `title`, `fullScreen`, `closeOnBackdrop` |
| `BottomSheet` | Bottom-anchored modal (pickers, actions) | `visible`, `onClose`, `snapPoints`, `title` |
| `SegmentedControl` | Tab-like single-choice control | `options`, `value`, `onChange`, `label` |
| `EmptyState` | "No data" placeholder | `icon`, `title`, `message`, `ctaLabel`, `onCta` |
| `ErrorState` | Fetch/error placeholder | `icon`, `title`, `message`, `retryLabel`, `onRetry` |
| `Loader` | Spinner (inline or full-screen overlay) | `fullScreen`, `size`, `message` |
| `PaginatedList` | Infinite-scroll list with loading/empty/error built in | `data`, `renderItem`, `keyExtractor`, `isLoading`, `isLoadingMore`, `isError`, `hasMore`, `onLoadMore`, `onRetry`, `emptyProps`, `errorProps` |
| `CustomImage` | Image that may be a URI, local asset, or SVG component | `source` (`ImageSourcePropType` or `React.FC<SvgProps>`) |

Design tokens (`src/constants/`, exported from `src/constants/index.ts`):
- **`Colors`** — never read directly; always go through `useThemeColors().colors` so light/dark both work.
- **`Spacing`** — `xs`(4) `sm`(8) `md`(16) `lg`(24) `xl`(32) `xxl`(48). Use these for all margin/padding/gap
  values instead of hardcoded numbers.
- **`Typography`** — `fontSize`, `fontWeight`, `lineHeight`, `fontFamily` (Poppins) scales. `ThemedText`
  variants already apply `fontSize`/`fontFamily`/`lineHeight`; reach for the raw tokens only when styling
  something `ThemedText` doesn't cover. See "Typography & Fonts" below for the font details.
- **`Radius`** — `xs`(4) `sm`(8) `md`(12) `lg`(16) `xl`(24) `full`(9999). Use for `borderRadius` instead of
  hardcoded numbers. Exception: a perfect-circle radius (`width / 2` on a square element) is a computed
  relationship to that element's own size, not an independent constant — leave those inline.

Shared hooks (`src/hooks/`):
- `useThemeColors()` — active palette + `isDark` + `toggleTheme`/`setTheme`.
- `useAppTranslation()` — `t()` for all user-facing copy (see i18n rule below).
- `useAuthStore()` — auth state (`isAuthenticated`, `login`, `logout`).
- `useToast()` — success/error/info toasts via `ToastProvider`.
- `useIsTablet()` — reactive tablet/layout-branching check. See "Responsive Scaling & Tablet Support" below.

### Responsive Scaling & Tablet Support

`Spacing`/`Typography`/`Radius` stay **fixed, unscaled** by default — every screen is built and reviewed
against their literal values, and uniformly inflating them on larger screens doesn't produce a good tablet
layout anyway (it just renders an oversized phone layout). Two separate, opt-in tools instead:

- **`src/utils/scaling.ts`** (`scale`, `verticalScale`, `moderateScale`, `moderateVerticalScale`, `normalize`)
  — device-relative sizing for *specific elements* that need it (a hero image, a logo circle), computed from
  a 375×812 baseline. Not reactive to rotation (called once at style-definition time) — reach for these only
  where a screen has a specific reason to, never as a blanket replacement for the design tokens.
- **`useIsTablet()`** (`src/hooks/useIsTablet.ts`) — the real tablet-compatibility lever, for **layout
  branching** (column counts, side-by-side vs. stacked, navigation shape) rather than number-scaling.
  Reactive via `useWindowDimensions()` (updates live on rotation/iPad Split View), breakpoint is
  `Math.min(width, height) >= 600` (Android's `sw600dp` convention — orientation-independent).
  `app.json`'s `orientation` is `"default"` (not locked to portrait) so rotation can actually happen.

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
   `ThemedText` variants. A hex color or a raw `16`/`24` in a `StyleSheet` is a bug, not a style choice.
2. **No hardcoded user-facing strings.** Add a key to `src/i18n/en.json` (and `de.json`), then read it via
   `useAppTranslation().t('namespace.key')`.
3. **No direct icon-library imports.** Always render icons through `AppIcon`.
4. **Wrap every screen body in `AppPageTemplate`** unless it's a full-bleed view (map/camera) — don't hand-roll
   `ScrollView`/`KeyboardAvoidingView` per screen.
5. **Compose existing components before writing raw `View`/`Text`/`TextInput`.** If a design shows a labeled
   switch, that's `ThemedToggle`, not a hand-built `Switch` + `Text` row. If it shows a card list, that's
   `Card` (+ `PaginatedList` if paginated/async), not a bespoke `FlatList`.

### Adding a new component
Only do this when the inventory above genuinely has no match (or an existing component would need to change
shape, not just add a prop, to fit).
1. **Global/reusable across features** → `src/components/<Name>.tsx`, and export it from
   `src/components/index.ts` (with its props type, if consumers will need it — see existing exports as the
   pattern).
2. **One-off, specific to a single feature** → keep it colocated inside that feature's folder
   (`src/features/<domain>/<Feature>/`) instead of polluting the global component library.
3. Every new global component must: accept a `style` prop for overrides, read colors via `useThemeColors()`
   (support both themes), and follow the prop-naming conventions already in use (`onPress`, `onChange`,
   `variant`, `label`, etc. — match the existing components' vocabulary rather than inventing new terms for
   the same concept).
4. If an existing component is *close* but missing a variant/prop, extend it (add a prop/variant) rather than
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

### ESLint
- No `eslint.config.cjs`/`.prettierrc.json` are checked in yet, even though `eslint`/`eslint-config-expo`/
  `prettier` are already listed as devDependencies — see `ESLint + Prettier + Pre-commit Hook Setup.md` in
  the repo root for the proposed (not yet implemented) setup.

### Babel (`babel.config.js`)
- `babel-preset-expo` + `babel-plugin-module-resolver` (`@` → `./src`) + `react-native-reanimated/plugin`
  (must stay last in the plugin list).

## Development Workflow

### Building a screen from a design or prompt
1. **Inventory first.** Read `src/components/index.ts` and the "Component inventory" table under
   "Component Reuse Policy" above. List which existing components cover the design, and which (if any)
   genuinely have no match.
2. Create the feature folder under `src/features/<domain>/<Feature>/` with `.tsx`, `.viewmodel.ts`,
   `.styles.ts`, and `index.ts`, following the existing `Login`/`Home`/`Settings` features as a template.
   - `<Feature>.tsx` (View): layout only, composed from `AppPageTemplate` + existing components. No inline
     business logic, no direct API calls, no raw color/spacing values.
   - `<Feature>.viewmodel.ts`: all state, side effects, and derived values, returned as a single hook the
     view calls.
   - `<Feature>.styles.ts`: `StyleSheet.create` for layout only — colors/spacing still come from
     `useThemeColors()`/`Spacing` inside the component, not hardcoded in the stylesheet.
3. Add any new copy to `src/i18n/en.json` and `src/i18n/de.json` under a namespace matching the feature.
4. Only build a new component per the "Adding a new component" rules above — and prefer extending an
   existing one over creating a near-duplicate.
5. Add a thin route file under `src/app/` (inside `(auth)` or `(tabs)` as appropriate, or a new route group
   if the design introduces a new top-level flow) that imports and renders the feature component. Routes
   contain no UI or logic of their own.
6. Run `bunx tsc --noEmit` before considering the screen done (no lint config exists yet to also run).

## Environment & Native Config

- No `react-native-config`/`.env.*` per-flavor setup and no checked-in native projects. All native
  configuration (bundle identifier, icons, splash screen, plugins) lives in `app.json`.
- `expo-router`, `expo-localization`, and `expo-splash-screen` are registered as Expo config plugins in
  `app.json`.
- If real multi-environment builds or Firebase/Sentry/biometrics integrations are needed, add them as Expo
  config plugins and/or EAS Build profiles.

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
