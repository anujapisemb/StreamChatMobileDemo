# Core scaffold

| | |
|---|---|
| **Module ID** | F0 |
| **Branch** | `main` / `develop` (no dedicated feature branch — this is the root everything else builds on) |
| **Group** | Foundation |
| **Status** | Partial |
| **Depends on** | none — root of everything |
| **Feature flag** | n/a — always present |

## Overview
TypeScript, folder structure, theming, and env/flavor config that every other module builds on top of.

## Why it's in this group
Foundation — the base every generated project needs regardless of which Selectable/Health modules are picked.

## Dependencies & setup
Already in place: Expo SDK 55 + TypeScript strict, MVVM folder structure (`src/features/<domain>/<Feature>/`),
`useThemeColors`/MMKV-backed theming, path aliases (`@/*`), ESLint/Prettier/Husky/Jest tooling (see
`eslint.config.cjs`, `.prettierrc.json`, `.husky/`).

Not yet built: a **module registry** (a central place features register into instead of hand-editing shared
files) and **flavor config** (dev/qa/stage/prod via `app.config.ts` + `APP_ENV`, see `docs/boilerplate-plan.html`
§04). Until the registry exists, follow the "keep the integration point small and flag it" guidance in
CLAUDE.md's Feature Branch Conventions.

## Registry / wiring
N/A — this module *is* the thing other modules register into, once the registry itself is built.

## Testing notes
Existing `jest` + `jest-expo` + React Native Testing Library setup already runs (see `package.json` scripts
`test`, `test:coverage`, `test:ci`). No scaffold-specific tests beyond keeping the build/typecheck green.

## Related files
`src/app/_layout.tsx`, `src/constants/`, `src/hooks/useThemeColors.ts`, `src/utils/storage.ts`,
`tsconfig.json`, `babel.config.js`, `eslint.config.cjs`, `.prettierrc.json`, `.husky/`.
