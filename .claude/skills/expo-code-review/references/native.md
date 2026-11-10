# Native / Expo

Load only if `app.json`, plugins, ios/, android/, eas.json, or native-module
imports churn.

- **Expo Go vs dev client.** If `expo-dev-client` or a config plugin is in
  the app, Expo Go is the wrong verification target. Say so in the review
  if the PR claims it was "tested in Expo Go" for a native-module change.
- **Config plugins.** A new native module without an `app.json` `plugins`
  entry (or a documented `expo prebuild` step) will work on the author's
  already-prebuilt binary and crash on CI / a teammate's clean prebuild.
- **Permissions.** Camera, photos, notifications, location: usage strings
  in `app.json` / `Info.plist` / AndroidManifest. A new API call without
  the permission is an Android crash / iOS silent-deny. Handle deny — don't
  leave a spinner.
- **New Architecture.** If `newArchEnabled` is on, a library that isn't
  Fabric-ready is a release-blocker, not a warning. Check the lib's docs.
- **EAS.** `eas.json` profile diffs, credentials JSON, keystore paths.
  Never approve a committed secret. `EXPO_TOKEN` in a workflow file is
  blocking.
- **iOS / Android divergence.** `Platform.OS` branches that only implement
  iOS (or only Android) on a user-facing path are should-fix unless the
  ticket said so. `Platform.select` with a missing key falls through to
  `default` — confirm that default is correct, not empty.
- **Don't edit `ios/` / `android/` by hand** in a managed/prebuild app
  unless the PR is *about* a native patch. Those folders are generated;
  the change will vanish on next prebuild. Prefer a config plugin.
- **OTA (`expo-updates`).** Native-module or permission changes cannot
  ship OTA. If the PR mixes JS UI with a plugin change, the release notes
  must say "store build required."
