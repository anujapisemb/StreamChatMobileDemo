---
name: run-expo
description: Start Metro, run iOS/Android simulators, and run jest-expo tests for an Expo app. Use when asked to run the app, verify a screen, check a layout on a phone, or take a screenshot of a React Native screen.
---

# Run an Expo app

Find the app root: directory with `app.json` / `app.config.ts`. In a
monorepo that's often `apps/patient` (or similar), not the git root.

## Start

```bash
npx expo start                 # Metro; then press i / a
npx expo start --ios           # iOS Simulator
npx expo start --android       # Android emulator
```

Dev client apps: `npx expo start --dev-client`. Expo Go will not load
native modules.

Wait for "Metro waiting on" / the bundler URL before claiming it's up.

## Tests

```bash
npx jest path/to/file.test.ts                  # focused
npx jest --watchAll=false                      # one-shot full
TZ=UTC npx jest path/to/file.test.ts           # date-sensitive
```

`npm test` / `yarn test` is often watch mode and never exits — don't use
it unattended. Prefer the repo's documented target (`yarn test`, Nx, etc.).

## Visual check (required for UI work)

1. Phone width (~375) on **iOS Simulator**.
2. Same screen on **Android emulator**.
3. If the ticket mentions tablet / landscape, do those too.
4. Keyboard: tap an input and confirm the CTA is still reachable.
5. Text size: check the smallest and the largest, relaunching the app after
   each change. Smaller sizes apply as-is; larger ones stop at 1.25x.
   `xcrun simctl ui booted content_size extra-small` (then
   `accessibility-extra-extra-extra-large`, and `large` to reset).

There is no Chrome driver here — native UI is not Expo web. Screenshot
the simulator (`⌘S` on iOS sim, or `xcrun simctl io booted screenshot`)
and **open the PNG**. Identical before/after means the style never reached
the native view.

## Gotchas

- Port **8081** busy → stale Metro. `lsof -ti:8081 | xargs kill`.
- "Invariant Violation: Native module X" in Expo Go → you needed a
  dev-client rebuild, not a JS reload.
- iOS sim first launch of a dev client is slow; don't treat a white
  screen in the first 20s as a regression.
- Android emulator must be **running** before `expo start --android`.
