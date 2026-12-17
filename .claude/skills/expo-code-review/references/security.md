# Security

Load only if auth, storage, logging, WebView, uploads, or env files churn.

- **Tokens.** `expo-secure-store` or Keychain. AsyncStorage / MMKV / Redux
  persist for a refresh token is blocking. `expo-constants` `extra` is in
  the JS bundle — not a secret store.
- **Logging.** `console.log(user)` and Sentry/Crashlytics breadcrumbs with
  a profile payload. New logs that include email, name, or health data:
  should-fix / blocking depending on the field. Prefer ids.
- **Deep links.** An incoming URL is untrusted input. Don't `router.push`
  an arbitrary path from a link. Allowlist routes; never put tokens in the
  query string.
- **WebView.** `originWhitelist`, no `injectedJavaScript` with user data,
  `https` only. `onMessage` is a trust boundary.
- **Clipboard / screenshots.** Auth codes and report PDFs: know whether
  the screen should block screenshots (`expo-screen-capture`) before you
  ship PHI to a new surface.
- **Env.** `app.config.ts` `extra` and `.env` that ships in the client are
  public. API keys that must stay server-side don't belong here. A diff to
  `ENDPOINT_URL` / `extra.apiUrl` is blocking until explained — it breaks
  every teammate's Metro or points prod at staging.
- **Uploads.** Image/PDF from the picker: size + type check before upload.
  Don't put the local `file://` URI into logs.
- **Biometrics.** Success of FaceID is not proof of *which* user. Still
  bind to the stored credentials; don't skip SecureStore because "they
  just unlocked the phone."
