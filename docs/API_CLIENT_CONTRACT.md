# API client contract

For backend teams. Publish a package that follows these rules and any app built from this boilerplate can install it
with no code of its own. [`packages/sample-api-client`](../packages/sample-api-client) follows them all: copy it.

## Package

| Rule | Why |
|---|---|
| Name: `@<owner>/<project>-api-client`, lowercase, e.g. `@mindbowser/acme-api-client` | GitHub Packages requires the scope to be the GitHub owner. The project name keeps two projects from claiming one name |
| Registry: GitHub Packages (`publishConfig.registry` in `package.json`) | The app's `.npmrc` already points there |
| Contents: compiled CommonJS (`main`) and type definitions (`types`) | Jest and Metro do not compile TypeScript inside packages |
| `axios` is a peer dependency | The app and the package then share one copy |
| No server URL in the generated code (`baseUrl: false`) | An app that forgets to set one should fail, not call the wrong server |

## Version

The package version always equals `info.version` in the OpenAPI spec.

| Change | Version |
|---|---|
| An endpoint or field is removed or renamed, or a request field becomes required | Major |
| A new endpoint, or a new optional field | Minor |
| A fix or documentation | Patch |

A published version never changes. To fix something, publish the next one.

- **Release:** push the tag `api-client-v<version>`. The workflow refuses a breaking change without a major bump,
  comparing with the highest release tag below the new version.
- **Pre-release** (`2.0.0-rc.1`): published under the `next` label, so `yarn add` and `yarn upgrade` keep installing
  the last release. Install it by its exact version. Pre-release tags are never used as the base for the check.
- **Delete a tag whose run failed**, so it can't be mistaken for a release.

## Exports

| Export | Notes |
|---|---|
| One function per `operationId`, and the spec's types | Generated with `@hey-api/openapi-ts` |
| `configureApiClient({ baseUrl, storage, timeout?, headers?, logger? })` | The app calls it once, at start |
| `AuthenticationManager` | `login`, `logout`, `getAccessToken`, `refresh` |
| `TokenStorage`, `StoredTokens`, `ApiClientLogger` | Types the app implements |

```ts
interface StoredTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // milliseconds since 1970
}

interface TokenStorage {
  getTokens(): StoredTokens | null; // may also return a Promise, as may the others
  setTokens(tokens: StoredTokens): void;
  clearTokens(): void;
  onSessionExpired?(): void;
}
```

## Behaviour the app relies on

- **One refresh at a time.** Calls to `refresh()` made while one is running share its result.
- **A 401 is refreshed and retried once.** Not for login, refresh or logout.
- **Only a 401 or 403 from the refresh endpoint ends the session.** It clears the tokens, then calls
  `onSessionExpired`. A timeout or server error leaves the user signed in.
- **The package never stores tokens.** It only uses the `storage` it is given.
- **Nothing sensitive reaches the logger:** no tokens, request bodies or responses.

## The API itself

Send `Cache-Control: no-store` with every response that holds tokens or personal data. Without it, iOS saves the
response to an unencrypted cache file on the phone. The app also asks for this through `headers`, but the server is the
only place that covers every client.

## Publishing

Copy [`publish-api-client.yml`](../.github/workflows/publish-api-client.yml) and the package's `scripts/` folder, then
change `PACKAGE_DIR`. To release:

1. Set the same version in `openapi.json` and `package.json`, and merge.
2. Push the tag: `api-client-v1.2.0`.

The workflow stops if the tag and versions differ, or if `oasdiff` finds a breaking change without a new major version.
It uses the repository's own `GITHUB_TOKEN`, so there is no secret to add.
