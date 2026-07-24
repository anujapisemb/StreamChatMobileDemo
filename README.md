# React Native Expo MVVM Boilerplate (TypeScript) 🚀

A production-ready React Native boilerplate built using **Expo SDK 55**, **TypeScript**, and a clean, scalable **MVVM** architecture tailored for modern React Native development.

## 🌟 Key Features

- **Expo SDK 55**: The latest and greatest from Expo, optimized for performance, scalability, and stability.
- **TypeScript First**: Strictly typed codebase for a better developer experience and fewer runtime errors.
- **Clean MVVM Architecture**: Clear separation of concerns between Views (UI components), ViewModels (custom hooks for business logic), and Models (data definitions).
- **File-based Navigation (expo-router)**: Intuitive and scalable routing using the built-in `src/app/` directory.
- **Built-in Theming**: Leverages `useColorScheme` from React Native with an abstraction layer that persists manual user overrides in `MMKV`. No heavy custom `ThemeProvider` overhead!
- **Internationalization (i18n)**: Out-of-the-box support for multiple languages (English and German configured by default) using `i18next` and `expo-localization`.
- **Redux Toolkit**: `src/redux/` for feature/domain data fetched via the API — kept separate from the MMKV-backed stores used for cross-cutting UI state (auth/theme/language).
- **Axios API Client**: `src/services/ApiClient.ts` with request/response interceptors — Bearer token attach, 401 refresh-and-retry queue, 403 session clear.
- **Poppins Typography & Tablet Support**: 4-weight Poppins font family via `expo-font`, applied automatically through `ThemedText`, plus opt-in responsive scaling and a `useIsTablet()` hook for tablet/iPad layout branching.
- **Absolute Imports**: Fully configured with `@/*` aliases mapping to the `src/` directory for cleaner paths.
- **Tested Defaults**: All the tedious configurations out of the way so you can focus on building features.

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
│   └── (tabs)/        # Tab navigation configuration
├── features/          # MVVM feature domains
│   ├── home/          # Home feature domain
│   └── settings/      # Settings feature domain
├── components/        # Reusable global UI components (ThemedText, Button)
├── constants/         # Cross-app values (Colors, Spacing, Typography, Radius)
├── hooks/             # Shared custom React hooks (i18n, Theme, useIsTablet)
├── i18n/              # Translation files (en.json, de.json) and config
├── models/            # Shared TypeScript types and interfaces
├── redux/             # Redux Toolkit: store, typed hooks, feature slices
├── services/          # ApiClient (axios) + Endpoints — see CLAUDE.md
├── store/             # MMKV-backed cross-cutting state (auth, theme)
└── utils/             # Helper / utility functions (incl. opt-in scaling.ts)
```

---

## 🚀 Getting Started

Follow these steps to generate and run this project locally.

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer recommended)
- `npm` (v10+), `yarn`, or `bun`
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
   Run the following command at the root of the project to install all required libraries.

   ```bash
   npm install
   # or with bun:
   bun install
   ```

3. **Generate Native Directories (Prebuild)**:
   Since this boilerplate uses custom native configurations (e.g., `react-native-mmkv`, `expo-router`), you need to generate the `ios` and `android` directories if you plan to build the app locally or run it on a simulator/device without Expo Go.

   ```bash
   npx expo prebuild --clean
   # or with bun:
   bunx expo prebuild --clean
   ```

4. **Install iOS Pods (macOS only)**:
   If you are developing for iOS, you must install the CocoaPods dependencies after prebuilding.

   ```bash
   npx pod-install
   # or manually:
   cd ios && pod install && cd ..
   ```

5. **Start the Expo development server**:
   Start up Metro, the JavaScript bundler for React Native.
   ```bash
   npm start
   # or with bun:
   bun start
   ```

### Running the App

After you execute `npm start`, a QR code will appear in your terminal. You can run the application in a few different ways:

- **Physical Device**: Open the camera app (on iOS) or Expo Go app (on Android) and scan the QR code in the terminal.
- **iOS Simulator**: Type `i` in the terminal to launch the app on an iOS Simulator.
- **Android Emulator**: Type `a` in the terminal to launch the app on an Android Emulator.
- **Web**: Type `w` in the terminal to launch the app directly in a web browser.

---

## 🛠 Available Scripts

In your project directory, you can run:

- **`npm start`** (or `bun start`): Starts the Expo development bundler.
- **`npm run android`** (or `bun run android`): Compiles the native Android app and runs it on a connected device/emulator.
- **`npm run ios`** (or `bun run ios`): Compiles the native iOS app and runs it on a connected device/simulator.
- **`npm run web`** (or `bun run web`): Hosts the web version of the application.
- **`npx expo prebuild`**: Auto-generates the `ios` and `android` native folders based on your `app.json` configuration.

---

## 📘 Project Planning Docs

For future project work and AI-assisted development, use these repo docs:

- `docs/PROJECT_ROADMAP.md` → phased roadmap for productizing and scaling this boilerplate
- `docs/PROJECT_WORK_PROMPT.md` → reusable prompt template for future implementation tasks

---

## 🎨 Theming

All theme colors are consolidated in `src/constants/Colors.ts`.
The centralized `useThemeColors` hook applies the correct palette dynamically based on the system's preferences or a manually overrode state persisted via `MMKV`. No extra React Context required!

## 🌍 Adding Languages (i18n)

The app is pre-configured with English (`en`) and German (`de`). Adding another language is straightforward:

1. Create a new dictionary JSON file in `src/i18n/` (e.g., `fr.json`).
2. Add the translation to the `resources` object inside `src/i18n/index.ts`.
3. Update the `SupportedLanguage` TypeScript union type in `src/models/index.ts`.

---

## 📜 License

This project is licensed under the MIT License.
