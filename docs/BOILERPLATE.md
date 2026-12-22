# React Native Expo MVVM Boilerplate (TypeScript) 🚀

A production-ready React Native boilerplate built using **Expo SDK 58**, **TypeScript**, and a clean, scalable **MVVM** architecture tailored for modern React Native development.

## 🌟 Key Features

- **Expo SDK 58**: The latest and greatest from Expo (React Native 0.88), optimized for performance, scalability, and stability.
- **TypeScript First**: Strictly typed codebase for a better developer experience and fewer runtime errors.
- **Clean MVVM Architecture**: Clear separation of concerns between Views (UI components), ViewModels (custom hooks for business logic), and Models (data definitions).
- **File-based Navigation (expo-router)**: Intuitive and scalable routing using the built-in `src/app/` directory.
- **Multi-environment Flavors**: `dev`/`qa`/`stage`/`uat`/`prod` selected by `APP_ENV`, driving per-flavor app name, bundle identifier, and API base URL through `app.config.ts` + matching `eas.json` build profiles.
- **Built-in Theming**: Leverages `useColorScheme` from React Native with an abstraction layer that persists manual user overrides in `MMKV`. No heavy custom `ThemeProvider` overhead!
- **Internationalization (i18n)**: Out-of-the-box support for multiple languages (English and German configured by default) using `i18next` and `expo-localization`.
- **Redux Toolkit**: `src/redux/` for feature/domain data fetched via the API — kept separate from the MMKV-backed stores used for cross-cutting UI state (auth/theme/language).
- **Published API Client**: typed functions from a package the backend team publishes, with `ApiClient` (axios) for anything it does not cover. Both share one token refresh.
- **Encrypted Auth Tokens**: AES-256, with the key in the iOS Keychain / Android Keystore.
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

The boilerplate strictly adheres to an organized SDK 58 `src/` directory convention:

```text
src/
├── app/               # Root routing layer (expo-router)
│   ├── _layout.tsx    # Global stack & providers
│   ├── (auth)/         # Auth group: login, register, forgot-password
│   └── (tabs)/          # Tab navigation: home, orders, settings, chat (flagged)
├── features/          # MVVM feature domains
│   ├── auth/           # Login, Register, ForgotPassword
│   ├── home/            # Home feature domain
│   ├── chat/            # Stream Chat POC
│   └── settings/         # Settings feature domain
├── components/        # Reusable global UI components (ThemedText, Button, ...)
├── constants/         # Cross-app values (Colors, Spacing, Typography, Radius)
├── hooks/             # Shared custom React hooks (i18n, Theme, useIsTablet, toast)
├── i18n/              # Translation files (en.json, de.json) and config
├── mocks/             # All mock data, one file per resource. Delete as real APIs arrive
├── models/            # Shared TypeScript types and interfaces
├── providers/         # App-wide React providers (ToastProvider)
├── redux/             # Redux Toolkit: store, typed hooks, feature slices
├── services/          # Published API client, ApiClient (axios), Endpoints — see CLAUDE.md
├── store/             # MMKV-backed cross-cutting state (auth, theme)
└── utils/             # Helper / utility functions (incl. opt-in scaling.ts)
```

See `CLAUDE.md` for detailed architecture conventions.

---

## 🚀 Getting Started

Follow these steps to generate and run this project locally.

### Prerequisites

- [Node.js](https://nodejs.org/) (v22.13+ — Expo SDK 58 / React Native 0.88 requires Node ≥ 22.13)
- `yarn` (classic v1) — this repo commits `yarn.lock`, so use yarn rather than npm/bun to keep the lockfile and CI consistent.
- A native development build. Expo Go cannot run this app, because `react-native-mmkv` needs native code.
- (Optional, iOS builds) [Xcode](https://developer.apple.com/xcode/) **26.4+** on macOS **13.4+** — SDK 58 keeps SDK 57's minimums and targets iOS 16.4+.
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
   yarn prebuild:dev
   ```

   Pick the flavor you intend to run — `prebuild:dev|qa|stage|uat|prod`. The bundle id and app name are baked
   into the generated projects, so **re-run this whenever you switch flavors**. See
   [Environments](#-environments) for the full explanation.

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

### Troubleshooting prebuild / `pod install`

**`pod install` fails with a `[Codegen] Error: ... must be of type React.ElementRef<>` (or any other codegen error).**
A native dependency has floated off the version Expo verified for this SDK, and its codegen spec now targets
a newer React Native than the one installed. Check first, then realign:

```bash
npx expo install --check
```

If it reports drift, fix it with Expo's resolver rather than hand-editing versions — and run it twice, since
the first pass only covers `dependencies` and a second is needed for `devDependencies`:

```bash
npx expo install --fix
```

CI runs `expo install --check` on every PR, so this should rarely reach your machine. Note that
`react-native-nitro-modules`, `react-native-mmkv`, `@gorhom/bottom-sheet`, `@react-native/jest-preset`, and
`test-renderer` are **not** Expo-managed — neither command touches them, so bump them by hand when upgrading
the SDK.

**`pod install` fails with `Unicode Normalization not appropriate for ASCII-8BIT`.**
CocoaPods needs a UTF-8 locale. Either add `export LANG=en_US.UTF-8` to your shell profile, or run the
command as `LANG=en_US.UTF-8 pod install`.

**Anything else.** `npx expo-doctor@latest` covers config-schema and dependency problems the above two miss.

### Running the App

After you execute `yarn start`, a QR code will appear in your terminal. You can run the application in a few different ways:

- **Physical Device**: build and install with `yarn ios:dev --device` or `yarn android:dev --device`.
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
| `dev`   | RN Boilerplate Dev   | `com.mindbowser.rn.expoboilerplate.dev`   | `https://dev-api.example.com`   |
| `qa`    | RN Boilerplate QA    | `com.mindbowser.rn.expoboilerplate.qa`    | `https://qa-api.example.com`    |
| `stage` | RN Boilerplate Stage | `com.mindbowser.rn.expoboilerplate.stage` | `https://stage-api.example.com` |
| `uat`   | RN Boilerplate UAT   | `com.mindbowser.rn.expoboilerplate.uat`   | `https://uat-api.example.com`   |
| `prod`  | RN Boilerplate       | `com.mindbowser.rn.expoboilerplate`       | `https://api.example.com`       |

> The URLs above are **placeholders**. When forking, change `BASE_BUNDLE_ID`, the display names, and the API
> URLs in `app.config.ts` — that's the only file that needs editing.

### How `APP_ENV` works

`APP_ENV` is the **only** switch. `app.config.ts` reads it at config-evaluation time and resolves `name`,
`ios.bundleIdentifier`/`android.package` and `extra.apiBaseUrl` from its `FLAVORS` map. Every flavor script
is just that variable prefixed onto an ordinary Expo command. There is no per-flavor `.env` file and no
`react-native-config` (a gitignored `.env` holds only local values such as the Stream key):

```bash
yarn start:qa        # === APP_ENV=qa expo start
```

If `APP_ENV` is unset it falls back to `dev`, which is why a bare `yarn start` works.

### Day-to-day commands

```bash
yarn start:qa        # Metro against the QA config
yarn android:uat     # build & run the UAT flavor on Android
yarn ios:prod        # build & run the prod flavor on iOS
```

### Prebuilding a flavor

The native `ios/`/`android/` projects are **generated**, not committed, and the flavor's bundle id and app
name are baked into them. So when you switch flavors you must regenerate:

```bash
yarn prebuild:qa
```

That is shorthand for `APP_ENV=qa expo prebuild --clean`. One platform at a time:

```bash
APP_ENV=uat npx expo prebuild --clean --platform ios
APP_ENV=prod npx expo prebuild --clean --platform android
```

iOS needs pods afterwards:

```bash
cd ios && pod install && cd ..
```

Three things to know:

- **Always pass `--clean` when switching flavors.** Without it you keep the previous flavor's native project
  while the JS config moves on — the resulting bundle-id mismatch usually surfaces much later as a confusing
  signing or upload failure.
- **In scripts and CI, use `CI=1` — not `--non-interactive`.** `expo prebuild` has no such flag; it prints
  `--non-interactive is not supported, use $CI=1 instead` and carries on prompting. This is what
  `fastlane/Fastfile` does:
  ```bash
  APP_ENV=qa CI=1 npx expo prebuild --clean --platform ios
  ```
- **The Xcode project name changes per flavor.** Expo derives it from the display name with
  non-alphanumerics stripped, so `APP_ENV=qa` produces `ios/RNBoilerplateQA.xcodeproj`, not a fixed name.
  Never hardcode a scheme; derive it (see `ios_scheme` in `fastlane/Fastfile`).

### Verifying a flavor

Check what a flavor resolves to without building anything:

```bash
APP_ENV=qa npx expo config --type public
```

Expect the QA display name, a `.qa`-suffixed bundle id, and the QA `apiBaseUrl`. Add `--json` for a
machine-readable form — that is exactly how the fastlane lanes read the bundle id, so `app.config.ts` stays
the single source of truth.

### Where `APP_ENV` comes from in each context

You never set `APP_ENV` by hand outside a local shell — each entry point supplies it, and all four converge on
the same `app.config.ts`:

| Context | How the flavor is set |
| --- | --- |
| Local scripts | The script itself — `"start:qa": "APP_ENV=qa expo start"` in `package.json` |
| EAS cloud build | `eas.json` → the profile's `"env": { "APP_ENV": "qa" }` block |
| Self-hosted fastlane | The lane argument — `bundle exec fastlane ios beta env:qa`, which `run_prebuild` turns into `APP_ENV=qa` |
| Bare `expo` command | Whatever you export; unset falls back to `dev` |

Because a build only ever gets its identity from `app.config.ts`, an artifact produced by EAS and one produced
by the self-hosted runner for the same flavor carry identical bundle ids and API URLs.

### Adding or changing a flavor

Edit the `FLAVORS` map in `app.config.ts`, then mirror it in three places or the new flavor will be
half-wired:

1. `eas.json` — a `build` profile (and a `submit` profile if it will be uploaded) with the matching `env`.
2. `package.json` — the `start:`/`android:`/`ios:`/`prebuild:`/`build:` scripts.
3. `.github/workflows/` — a `<flavor>-build.yml` and `<flavor>-selfhosted.yml`, plus a GitHub environment of
   that name holding the secrets.

`fastlane/Fastfile` needs only its `FLAVORS` list extended — it reads bundle ids from `app.config.ts` rather
than restating them.

---

## 🔌 API client package

The app calls the API through a typed package that the backend team publishes. What that package must contain is in
[`API_CLIENT_CONTRACT.md`](API_CLIENT_CONTRACT.md). By default the app uses a small sample from `vendor/`,
so you need no token to clone, install or run CI.

```ts
import { listExamples } from '@/services';

const { data } = await listExamples({ throwOnError: true });
```

Copy `ExampleSlice` and `useExampleData` for a new resource.

### Use your project's package

1. **Create a token.** On GitHub, create a **classic** personal access token with only `read:packages`. Fine-grained
   tokens do not work with GitHub Packages. If your organization uses SSO, authorize the token for it.
2. **Save it on your machine**, in `~/.npmrc` in your home folder. Never put it in the repo's `.npmrc`:
   ```
   //npm.pkg.github.com/:_authToken=YOUR_TOKEN
   ```
3. **Save it for builds** as a secret named `GH_PACKAGES_TOKEN`, in GitHub Actions and, if you use it, in EAS.
4. **Point to your GitHub owner** in the repo's `.npmrc`, if it is not `@mindbowser`.
5. **Swap the package:**
   ```bash
   yarn remove @mindbowser/rn-sample-api-client
   yarn add @mindbowser/acme-api-client
   ```
6. **Change the name** in `src/services/client.ts`. No other file mentions the package.
7. **Set your API URLs** in `app.config.ts`, then run `npx tsc --noEmit`. It lists the example code to replace.

You can then delete `packages/`, `vendor/` and `publish-api-client.yml`.

### Upgrade

```bash
yarn upgrade @mindbowser/acme-api-client
```

This stays within the current major version. **For a new major version**, ask for it by name, then fix what TypeScript
reports: each error is a call the API change affects.

```bash
yarn add @mindbowser/acme-api-client@^2.0.0
npx tsc --noEmit
```

### If it goes wrong

| Problem | Cause |
|---|---|
| `401` or `403` during install | The token is missing, expired, lacks `read:packages`, or is not authorized for SSO |
| `404` during install | The name is wrong, or your account cannot see the package |
| `Integrity check failed` for a file in `vendor/` | The file was rebuilt with the same version. Yarn caches it by path, so always raise the version when repacking |

### Change the sample

Edit `packages/sample-api-client/openapi.json`, raise the version there and in its `package.json`, run `yarn install`
and `yarn vendor` in that folder, then `yarn add` the new file from `vendor/`.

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
The non-prod profiles (`yarn build:dev|qa|stage|uat`) produce internal-distribution APKs and ad-hoc iOS
device builds — installable by testers on registered devices, but not uploadable to the stores.

The `<flavor>-build.yml` workflows take a **`submit`** boolean input (default `false`). Turning it on appends
`--auto-submit`, so a successful build goes straight to TestFlight / the Play Console — which requires the
matching `submit.<flavor>` profile in `eas.json` to be filled in (the checked-in values are
`REPLACE_WITH_…` placeholders).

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

## 🏗 Self-hosted builds (fastlane)

The second release path builds on your own macOS runner and uploads directly — **iOS → TestFlight**,
**Android → Firebase App Distribution**. Driven by `fastlane/Fastfile`, triggered by the
`<flavor>-selfhosted.yml` workflows, or run locally:

```bash
bundle install
bundle exec fastlane ios beta env:qa
bundle exec fastlane android beta env:qa
```

Each lane runs `expo prebuild --clean` for the requested flavor first, so `ios/`/`android/` are always
regenerated from `app.config.ts` rather than assumed correct. Both lanes read the bundle identifier straight
out of `app.config.ts` (via `expo config --json`), so there is no second list of bundle ids to keep in sync.

**Runner requirements** — the workflows target `runs-on: [self-hosted, macmini]`; change that label to match
your runner. It needs Ruby 3.x with Bundler, Xcode + command line tools, and the Android SDK. `Gemfile.lock`
is intentionally not committed, since runner and developer machines commonly differ in Ruby version.

### Required secrets

Set these on the GitHub **environment** matching each flavor (`dev`/`qa`/`stage`/`uat`/`prod`):

| Secret | Used by |
| --- | --- |
| `APP_STORE_KEY_ID`, `APP_STORE_ISSUER_ID`, `APP_STORE_KEY_BASE64`, `APPLE_TEAM_ID` | iOS lane → TestFlight (App Store Connect API key, `.p8` base64-encoded) |
| `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` | Android lane release signing |
| `FIREBASE_TOKEN`, `FIREBASE_APP_ID_{DEV,QA,STAGE,UAT,PROD}` | Android lane → Firebase App Distribution |
| `EXPO_TOKEN` | EAS build / submit workflows |
| `GH_PACKAGES_TOKEN` | Every workflow that installs dependencies. Only when the API client comes from GitHub Packages |

Optional: `FIREBASE_TESTER_GROUPS` overrides the App Distribution tester group (defaults to `qa-testers`).

### Prerequisites no config can substitute for

- **The App Store Connect app record must already exist** for every bundle identifier you upload. The iOS
  lane calls `latest_testflight_build_number` to compute the next build number, which errors if the app was
  never registered. Create each flavor's app in App Store Connect first.
- **`eas init` must have populated `extra.eas.projectId`** in `app.config.ts` before any EAS workflow runs.
- `firebase_cli_token` authentication is deprecated in favour of a service-account credentials file. It still
  works today; worth migrating when convenient.

The Android job decodes the keystore into `android-signing/` before the lane and deletes it afterwards.
That directory, along with `*.jks`/`*.p8`/`*.ipa`/`*.apk`/`*.aab`, is gitignored — never commit signing material.

---

## 🛠 Available Scripts

**Development**

- `yarn start` — start the Expo dev server (resolves to the `dev` flavor).
- `yarn android` / `yarn ios` / `yarn web` — build and run natively / in a browser.
- `yarn start:<flavor>` / `yarn android:<flavor>` / `yarn ios:<flavor>` — same, for a specific flavor.
- `yarn prebuild:<flavor>` — regenerate `ios/` and `android/` from `app.config.ts` for that flavor
  (`APP_ENV=<flavor> expo prebuild --clean`). Required whenever you switch flavors.

`<flavor>` is one of `dev`/`qa`/`stage`/`uat`/`prod` throughout.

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

- **`code-quality.yml`** — Expo dependency-drift check (`expo install --check`) + lint + typecheck on push/PR to `main`/`develop`. It deliberately skips tests; `pr-coverage.yml` owns those.
- **`pr-coverage.yml`** — runs the Jest suite on PRs and posts a test + coverage summary comment, failing only if tests failed.
- **`gitleaks.yml`** — secret scanning on push/PR (config in `.gitleaks.toml`).
- **`{dev,qa,stage,uat,prod}-build.yml`** — manual (`workflow_dispatch`) EAS cloud builds per flavor, with an opt-in `submit` input.
- **`{dev,qa,stage,uat,prod}-selfhosted.yml`** — manual fastlane builds on the self-hosted macOS runner, uploading to TestFlight / Firebase App Distribution.

Both build families are `workflow_dispatch`-only so neither EAS minutes nor a shared runner are consumed by
an ordinary push; adding a `push:` trigger is a one-line change. They require the credentials listed under
"Self-hosted builds (fastlane)" above — until those are set, the build workflows will fail while
`code-quality`, `pr-coverage` and `gitleaks` run out of the box.

---

## 🧪 Testing

Jest is configured with the `jest-expo` preset. Tests live in the root `__tests__/` folder, mirroring `src/`.
`jest.setup.ts` mocks `react-native-mmkv` and the Keychain in memory, so storage-backed hooks and stores are testable without a native binding. Run `yarn test` or
`yarn test:coverage`.

---

## 📘 Project Planning Docs

For future project work and AI-assisted development, use these repo docs:

- `docs/PROJECT_ROADMAP.md` → phased roadmap for productizing and scaling this boilerplate
- `docs/API_CLIENT_CONTRACT.md` → what a published API client must contain
- `docs/COMPONENTS.md` → every shared component, with props and examples
- `docs/PROJECT_WORK_PROMPT.md` → how to write a prompt for a new screen
- `docs/designer-feedback.md` → form to fill in after building a screen with Claude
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
