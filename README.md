# React Native Expo MVVM Boilerplate (TypeScript) 🚀

A production-ready React Native boilerplate built using **Expo SDK 55**, **TypeScript**, and a clean, scalable **MVVM** architecture tailored for modern React Native development.

## 🌟 Key Features

- **Expo SDK 55**: The latest and greatest from Expo, optimized for performance, scalability, and stability.
- **TypeScript First**: Strictly typed codebase for a better developer experience and fewer runtime errors.
- **Clean MVVM Architecture**: Clear separation of concerns between Views (UI components), ViewModels (custom hooks for business logic), and Models (data definitions).
- **File-based Navigation (expo-router)**: Intuitive and scalable routing using the built-in `src/app/` directory.
- **Multi-environment Flavors**: `dev`/`qa`/`stage`/`uat`/`prod` selected by `APP_ENV`, driving per-flavor app name, bundle identifier, and API base URL through `app.config.ts` + matching `eas.json` build profiles.
- **Built-in Theming**: Leverages `useColorScheme` from React Native with an abstraction layer that persists manual user overrides in `MMKV`. No heavy custom `ThemeProvider` overhead!
- **Internationalization (i18n)**: Out-of-the-box support for multiple languages (English and German configured by default) using `i18next` and `expo-localization`.
- **Redux Toolkit**: `src/redux/` for feature/domain data fetched via the API — kept separate from the MMKV-backed stores used for cross-cutting UI state (auth/theme/language).
- **Axios API Client**: `src/services/ApiClient.ts` with request/response interceptors — Bearer token attach, 401 refresh-and-retry queue, 403 session clear.
- **Poppins Typography & Tablet Support**: 4-weight Poppins font family via `expo-font`, applied automatically through `ThemedText`, plus opt-in responsive scaling and a `useIsTablet()` hook for tablet/iPad layout branching.
- **Quality Gates Wired Up**: ESLint 9 (flat config) + Prettier + Husky + lint-staged + commitlint, with Jest (`jest-expo`) and React Native Testing Library ready to go.
- **CI Included**: GitHub Actions for lint/typecheck, PR test-coverage comments, secret scanning, and per-flavor EAS builds.
- **Absolute Imports**: Fully configured with `@/*` aliases mapping to the `src/` directory for cleaner paths.

## 🏗 Architecture (MVVM)

This boilerplate uses a hybrid MVVM (Model-View-ViewModel) pattern adapted specifically for React and React Native paradigms:

- **View (`*.tsx`)**: Pure UI components logic only. Views render the UI state provided by the ViewModel and hook up user interactions.
- **ViewModel (`*.viewmodel.ts`)**: Custom React hooks (e.g., `useHomeViewModel`) that encapsulate the state, business logic, asynchronous tasks, and API calls.
- **Model (`src/models/`)**: TypeScript types and interfaces representing the fundamental data structures exchanged across the app.
- **Styles (`*.styles.ts`)**: Separated `StyleSheet` objects to keep View files lean.

## 📂 Folder Structure

The boilerplate strictly adheres to an organized SDK 55 `src/` directory convention:

```text
src/
├── app/               # Root routing layer (expo-router)
│   ├── _layout.tsx    # Global stack & providers
│   ├── (auth)/         # Auth group: login, register, forgot-password
│   └── (tabs)/          # Tab navigation: home, settings
├── features/          # MVVM feature domains
│   ├── auth/           # Login, Register, ForgotPassword
│   ├── home/            # Home feature domain
│   └── settings/         # Settings feature domain
├── components/        # Reusable global UI components (ThemedText, Button, ...)
├── constants/         # Cross-app values (Colors, Spacing, Typography, Radius)
├── hooks/             # Shared custom React hooks (i18n, Theme, useIsTablet, toast)
├── i18n/              # Translation files (en.json, de.json) and config
├── models/            # Shared TypeScript types and interfaces
├── providers/         # App-wide React providers (ToastProvider)
├── redux/             # Redux Toolkit: store, typed hooks, feature slices
├── services/          # ApiClient (axios) + Endpoints — see CLAUDE.md
├── store/             # MMKV-backed cross-cutting state (auth, theme)
└── utils/             # Helper / utility functions (incl. opt-in scaling.ts)
```

See `CLAUDE.md` for detailed architecture conventions.

---

## 🚀 Getting Started

Follow these steps to generate and run this project locally.

### Prerequisites

- [Node.js](https://nodejs.org/) (v22+)
- `yarn` (classic v1) — this repo commits `yarn.lock`, so use yarn rather than npm/bun to keep the lockfile and CI consistent.
- [Expo Go](https://expo.dev/client) app installed on your physical iOS or Android device (for on-device testing).
- (Optional) [Xcode](https://developer.apple.com/xcode/) for running the iOS Simulator.
- (Optional) [Android Studio](https://developer.android.com/studio) for running an Android Emulator.

### Installation

1. **Clone the repository** (if you haven't already):

   ```bash
   git clone <repository-url>
   cd reactnative-expo-boilerplate-ts
   ```

2. **Install dependencies**:

   ```bash
   yarn install
   ```

3. **Generate Native Directories (Prebuild)**:
   Since this boilerplate uses custom native configurations (e.g., `react-native-mmkv`, `expo-router`), you need to generate the `ios` and `android` directories if you plan to build the app locally or run it on a simulator/device without Expo Go.

   ```bash
   npx expo prebuild --clean
   ```

4. **Install iOS Pods (macOS only)**:
   If you are developing for iOS, you must install the CocoaPods dependencies after prebuilding.

   ```bash
   npx pod-install
   # or manually:
   cd ios && pod install && cd ..
   ```

5. **Start the Expo development server**:

   ```bash
   yarn start
   ```

### Running the App

After you execute `yarn start`, a QR code will appear in your terminal. You can run the application in a few different ways:

- **Physical Device**: Open the camera app (on iOS) or Expo Go app (on Android) and scan the QR code in the terminal.
- **iOS Simulator**: Type `i` in the terminal to launch the app on an iOS Simulator.
- **Android Emulator**: Type `a` in the terminal to launch the app on an Android Emulator.
- **Web**: Type `w` in the terminal to launch the app directly in a web browser.

---

## 🌱 Environments

The app ships five flavors, selected by the `APP_ENV` environment variable that `app.config.ts` reads.
Non-prod flavors get a suffixed bundle identifier so all five can be installed side by side on one device;
`prod` keeps the unsuffixed, store-registered identifier.

| Flavor  | Display name         | Bundle ID                                | API base URL                     |
| ------- | -------------------- | ---------------------------------------- | -------------------------------- |
| `dev`   | RN Boilerplate Dev   | `com.mindbowser.rnexpoboilerplate.dev`   | `https://dev-api.example.com`    |
| `qa`    | RN Boilerplate QA    | `com.mindbowser.rnexpoboilerplate.qa`    | `https://qa-api.example.com`     |
| `stage` | RN Boilerplate Stage | `com.mindbowser.rnexpoboilerplate.stage` | `https://stage-api.example.com`  |
| `uat`   | RN Boilerplate UAT   | `com.mindbowser.rnexpoboilerplate.uat`   | `https://uat-api.example.com`    |
| `prod`  | RN Boilerplate       | `com.mindbowser.rnexpoboilerplate`       | `https://api.example.com`        |

> The URLs above are **placeholders**. When forking, change `BASE_BUNDLE_ID`, the display names, and the API
> URLs in `app.config.ts` — that's the only file that needs editing.

Each flavor has matching scripts; a bare `yarn start` resolves to `dev`:

```bash
yarn start:qa        # APP_ENV=qa expo start
yarn android:uat     # APP_ENV=uat expo run:android
yarn ios:prod        # APP_ENV=prod expo run:ios
```

To verify what a flavor resolves to without building:

```bash
APP_ENV=qa npx expo config --type public
```

---

## 📦 Release builds

The environment flavor is selected by `APP_ENV` — use `prod` for store uploads; other flavors produce
suffixed bundle ids/display names for internal distribution.

### EAS Build (recommended — cloud, both platforms)

```bash
npx eas login       # one-time
yarn build:prod     # store-ready AAB (Android) + IPA (iOS), version auto-incremented
```

The `prod` profile in `eas.json` uses `distribution: store` with an Android **app-bundle** and
`autoIncrement: true`, so its artifacts are directly uploadable to the Play Console / App Store Connect.
The non-prod profiles (`yarn build:dev|qa|stage|uat`) produce internal-distribution APKs and iOS
**simulator** builds — useful for QA, not uploadable to the stores.

> **First-time setup**: run `eas init` once to link the Expo project, then paste the printed `projectId`
> into `extra.eas.projectId` in `app.config.ts` by hand — EAS CLI can only auto-patch `app.json`, not a
> `.ts` config.

To upload straight from EAS instead of downloading the artifact:

```bash
npx eas submit --profile prod --platform ios       # → App Store Connect / TestFlight
npx eas submit --profile prod --platform android   # → Google Play Console
```

### Local Android release build

```bash
APP_ENV=prod npx expo prebuild --platform android --clean
cd android && ./gradlew bundleRelease
```

The upload-ready bundle lands at `android/app/build/outputs/bundle/release/app-release.aab`. Use
`./gradlew assembleRelease` instead for an installable APK (device testing/QA — the Play Console requires
an AAB).

> **Signing caveat**: `expo prebuild` generates a debug keystore only. Before a locally built AAB is
> acceptable to the Play Store, configure a release keystore in `android/app/build.gradle`'s signing
> configs — or use EAS Build, which manages signing credentials for you. Note also that once the app ships
> with a real release keystore, testers must **uninstall** any debug-signed APK first — Android refuses to
> update an app whose signature changed.

### Local iOS build — Xcode archive → TestFlight

```bash
APP_ENV=prod npx expo prebuild --platform ios --clean
cd ios && pod install && cd ..
open ios/<YourScheme>.xcworkspace
```

Then in Xcode:

1. Select your app scheme and **Any iOS Device (arm64)** as the destination.
2. In **Signing & Capabilities**, select your Team and let Xcode manage signing.
3. Bump the build number if this version was already uploaded, then run **Product → Archive**.
4. When the archive finishes, the **Organizer** window opens — choose **Distribute App → App Store Connect → Upload**.
5. Once App Store Connect finishes processing (you'll get an email), the build appears under the app's
   **TestFlight** tab, where you can add internal/external testers and groups.

---

## 🛠 Available Scripts

**Development**

- `yarn start` — start the Expo dev server (resolves to the `dev` flavor).
- `yarn android` / `yarn ios` / `yarn web` — build and run natively / in a browser.
- `yarn start:<flavor>` / `yarn android:<flavor>` / `yarn ios:<flavor>` — same, for a specific flavor.
- `npx expo prebuild` — auto-generate the `ios` and `android` native folders from `app.config.ts`.

**Quality**

- `yarn lint` — run ESLint.
- `yarn prettier` — format with Prettier.
- `npx tsc --noEmit` — typecheck.

**Testing**

- `yarn test` — run the Jest suite.
- `yarn test:coverage` — run with a coverage report.
- `yarn test:ci` — CI mode (coverage + `jest-results.json` for the PR coverage comment).

**Builds**

- `yarn build:<flavor>` — trigger an EAS build for that flavor (`dev`/`qa`/`stage`/`uat`/`prod`).

---

## ✅ Continuous Integration

GitHub Actions workflows in `.github/workflows/`:

- **`code-quality.yml`** — lint + typecheck on push/PR to `main`/`develop`. It deliberately skips tests; `pr-coverage.yml` owns those.
- **`pr-coverage.yml`** — runs the Jest suite on PRs and posts a test + coverage summary comment, failing only if tests failed.
- **`gitleaks.yml`** — secret scanning on push/PR (config in `.gitleaks.toml`).
- **`{dev,qa,stage,uat,prod}-build.yml`** — manual (`workflow_dispatch`) EAS builds per flavor.

The EAS build workflows require the one-time `eas init` described above plus an `EXPO_TOKEN` repository
secret. Until both are in place, they will fail — everything else runs out of the box.

---

## 🧪 Testing

Jest is configured with the `jest-expo` preset. Test files are colocated with the code they cover (e.g.
`ThemedText.test.tsx` next to `ThemedText.tsx`). `jest.setup.ts` mocks `react-native-mmkv` with an in-memory
map so storage-backed hooks and stores are testable without a native binding. Run `yarn test` or
`yarn test:coverage`.

---

## 📘 Project Planning Docs

For future project work and AI-assisted development, use these repo docs:

- `docs/PROJECT_ROADMAP.md` → phased roadmap for productizing and scaling this boilerplate
- `docs/PROJECT_WORK_PROMPT.md` → reusable prompt template for future implementation tasks
- `docs/boilerplate-plan.html` → selectable-feature module catalog and branching model

---

## 🎨 Theming

All theme colors are consolidated in `src/constants/Colors.ts`.
The centralized `useThemeColors` hook applies the correct palette dynamically based on the system's preferences or a manually overridden state persisted via `MMKV`. No extra React Context required!

## 🌍 Adding Languages (i18n)

The app is pre-configured with English (`en`) and German (`de`). **`src/i18n/config.ts` is the single source
of truth** — its header comment carries the full step-by-step, summarized here:

1. Add the code to `SUPPORTED_LANGUAGES` in `src/i18n/config.ts` and give it a `LANGUAGE_LABELS` entry.
   (The `SupportedLanguage` type is derived from that array — there is nothing else to update.)
2. Create the dictionary JSON in `src/i18n/` (e.g. `fr.json`).
3. Register it in the `resources` object in `src/i18n/index.ts`.
4. Mirror the locale list in `app.config.ts`, then re-run `npx expo prebuild`.

---

## 📜 License

This project is licensed under the MIT License.
