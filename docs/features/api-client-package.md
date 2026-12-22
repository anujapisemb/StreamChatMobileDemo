# API client package

| | |
|---|---|
| **Module ID** | None: part of the core scaffold (F0) |
| **Branch** | `feature/api-client-package` |
| **Group** | Foundation |
| **Status** | Done |
| **Depends on** | F0 only |
| **Feature flag** | None: every API call depends on it |

## Overview
The app installs a typed API client that the backend team publishes, instead of writing its own. A bundled sample is
the default, so a fresh clone works without a token.

## Why it's in this group
Every generated project calls an API and needs a session that refreshes and is stored safely.

## Dependencies & setup
- `@mindbowser/rn-sample-api-client` (from `vendor/`), `expo-secure-store`, `expo-crypto`.
- `expo-secure-store` is registered in `app.config.ts`. Run `yarn prebuild:<flavor>` once after pulling this change.
- `GH_PACKAGES_TOKEN`: only when the client comes from GitHub Packages. See `docs/BOILERPLATE.md`.

## Registry / wiring
- `src/services/client.ts` is the only file that names the package.
- `src/services/configureApi.ts` configures it: base URL, token storage and logger.
- `src/utils/secureStorage.ts` encrypts tokens. Web uses `localStorage`, which is not encrypted.

## Testing notes
Covered: one refresh shared by both clients, session kept when a refresh call fails, key creation and loss, moving old
tokens, log redaction, the example slice and hook.

Login stays mocked, because the boilerplate has no backend. The mock has no refresh token, so the package sends its
requests without a token until real login is connected with `AuthenticationManager.login()`.

## Related files
`packages/sample-api-client/`, `vendor/`, `.npmrc`, `.github/actions/install/`, `.github/workflows/publish-api-client.yml`,
`scripts/eas-npm-auth.sh`, `src/services/`, `src/store/authStore.ts`, `src/utils/{secureStorage,logger}.ts`,
`src/hooks/useExampleData.ts`, [`docs/API_CLIENT_CONTRACT.md`](../API_CLIENT_CONTRACT.md)
